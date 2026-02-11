package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type Order struct {
	ID          uint      `json:"id"`
	TotalAmount float64   `json:"total_amount"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type OrderItem struct {
	ID          uint    `json:"id"`
	OrderID     uint    `json:"order_id"`
	ProductID   uint    `json:"product_id"`
	ProductName string  `json:"product_name"`
	Quantity    int     `json:"quantity"`
	UnitPrice   float64 `json:"unit_price" gorm:"column:unit_price"`
	Price       float64 `json:"price"`
	Subtotal    float64 `json:"subtotal"`
}

type Product struct {
	ID            uint    `json:"id"`
	Name          string  `json:"name"`
	Price         float64 `json:"price"`
	Stock         int     `json:"stock"`
	FlashPrice    float64 `json:"flash_price"`
	IsFlashSale   bool    `json:"is_flash_sale"`
}

var db *gorm.DB

func main() {
	dsn := "host=localhost user=flashmart password=flashmart dbname=flashmart port=5432 sslmode=disable"
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		panic("Failed to connect: " + err.Error())
	}

	db.AutoMigrate(&Order{}, &OrderItem{})

	r := gin.Default()
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT")
		c.Header("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	r.POST("/orders", createOrder)
	r.GET("/orders/:id", getOrder)

	println("💳 Order Service running on :8082")
	r.Run(":8082")
}

type CreateOrderRequest struct {
	Items []struct {
		ProductID uint `json:"product_id"`
		Quantity  int  `json:"quantity"`
	} `json:"items"`
}

// Helper function to fetch product details from Product Service
func getProductDetails(productID uint) (*Product, error) {
	resp, err := http.Get(fmt.Sprintf("http://localhost:8081/products/%d", productID))
	if err != nil {
		return nil, fmt.Errorf("failed to fetch product: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("product not found")
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var product Product
	if err := json.Unmarshal(body, &product); err != nil {
		return nil, err
	}

	return &product, nil
}

// Helper function to reduce product stock
func reduceProductStock(productID uint, quantity int) error {
	reqBody, _ := json.Marshal(map[string]int{"quantity": quantity})
	
	req, err := http.NewRequest(
		http.MethodPut,
		fmt.Sprintf("http://localhost:8081/products/%d/reduce-stock", productID),
		bytes.NewBuffer(reqBody),
	)
	if err != nil {
		return fmt.Errorf("failed to create request: %v", err)
	}
	req.Header.Set("Content-Type", "application/json")
	
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("failed to reduce stock: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("stock reduction failed: %s", string(body))
	}

	return nil
}

// Helper function to check if product is on flash sale and reduce flash sale stock
func checkAndReduceFlashSaleStock(productID uint, quantity int) error {
	// Try to reduce flash sale stock via Inventory Service
	reqBody, _ := json.Marshal(map[string]int{"quantity": quantity})
	
	req, err := http.NewRequest(
		http.MethodPut,
		fmt.Sprintf("http://localhost:8083/flash-sales/reduce-stock/%d", productID),
		bytes.NewBuffer(reqBody),
	)
	if err != nil {
		return nil // Not a flash sale item, skip
	}
	req.Header.Set("Content-Type", "application/json")
	
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return nil // Not a flash sale item, skip
	}
	defer resp.Body.Close()

	// If successful, it means this is a flash sale item
	if resp.StatusCode == http.StatusOK {
		return nil
	}

	// If not found or other error, it's not a flash sale
	return nil
}

func createOrder(c *gin.Context) {
	var req CreateOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if len(req.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No items in order"})
		return
	}

	order := Order{
		Status:      "pending",
		TotalAmount: 0,
	}

	if err := db.Create(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var totalAmount float64
	for _, item := range req.Items {
		// Fetch real product details from Product Service
		product, err := getProductDetails(item.ProductID)
		if err != nil {
			// Rollback order if product not found
			db.Delete(&order)
			c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Product ID %d not found", item.ProductID)})
			return
		}

		// Check if enough stock
		if product.Stock < item.Quantity {
			db.Delete(&order)
			c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Insufficient stock for %s", product.Name)})
			return
		}

		price := product.Price
		if product.IsFlashSale && product.FlashPrice > 0 {
			price = product.FlashPrice
		}
		
		subtotal := price * float64(item.Quantity)

		orderItem := OrderItem{
			OrderID:     order.ID,
			ProductID:   item.ProductID,
			ProductName: product.Name,
			Quantity:    item.Quantity,
			UnitPrice:   price,
			Price:       price,
			Subtotal:    subtotal,
		}

		if err := db.Create(&orderItem).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		totalAmount += subtotal

		// First, try to reduce flash sale stock (if this is a flash sale item)
		checkAndReduceFlashSaleStock(item.ProductID, item.Quantity)
		
		// Then reduce normal product stock
		reduceProductStock(item.ProductID, item.Quantity)
	}

	order.TotalAmount = totalAmount
	db.Save(&order)

	c.JSON(http.StatusOK, gin.H{
		"order_id":     order.ID,
		"total_amount": totalAmount,
		"status":       "success",
	})
}

func getOrder(c *gin.Context) {
	id := c.Param("id")
	var order Order
	if err := db.First(&order, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	var items []OrderItem
	db.Where("order_id = ?", order.ID).Find(&items)

	c.JSON(http.StatusOK, gin.H{
		"id":           order.ID,
		"total_amount": order.TotalAmount,
		"status":       order.Status,
		"created_at":   order.CreatedAt,
		"items":        items,
	})
}
