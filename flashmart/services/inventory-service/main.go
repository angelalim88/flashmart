package main

import (
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type FlashSaleItem struct {
	ID              uint      `json:"id"`
	ProductID       uint      `json:"product_id"`
	ProductName     string    `json:"product_name"`
	OriginalPrice   float64   `json:"original_price"`
	FlashPrice      float64   `json:"flash_price"`
	DiscountPercent int       `json:"discount_percent"`
	StockLimit      int       `json:"stock_limit"`
	StockAvailable  int       `json:"stock_available"`
	StartTime       time.Time `json:"start_time"`
	EndTime         time.Time `json:"end_time"`
	ImageURL        string    `json:"image_url"`
	Category        string    `json:"category"`
}

var db *gorm.DB

func main() {
	dsn := "host=localhost user=flashmart password=flashmart dbname=flashmart port=5432 sslmode=disable TimeZone=Asia/Jakarta"
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		panic("Failed to connect to database: " + err.Error())
	}

	r := gin.Default()
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE")
		c.Header("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	r.GET("/flash-sales", getFlashSales)
	r.POST("/flash-sales/purchase", purchaseFlashSale)
	r.PUT("/flash-sales/reduce-stock/:product_id", reduceFlashSaleStockByProduct)

	println("🔥 Inventory Service running on :8083")
	r.Run(":8083")
}

func getFlashSales(c *gin.Context) {
	var items []FlashSaleItem
	now := time.Now()

	// Query from flash_sales table which has all the needed columns
	err := db.Table("flash_sales").
		Where("start_time <= ? AND end_time >= ?", now, now).
		Where("stock_available > 0").
		Find(&items).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, items)
}

type PurchaseRequest struct {
	FlashSaleItemID uint `json:"flash_sale_item_id" binding:"required"`
	Quantity        int  `json:"quantity" binding:"required,min=1"`
}

// Reduce flash sale stock by product_id (for easier integration with cart)
func reduceFlashSaleStockByProduct(c *gin.Context) {
	productID := c.Param("product_id")
	var req struct {
		Quantity int `json:"quantity" binding:"required,min=1"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := db.Transaction(func(tx *gorm.DB) error {
		var item FlashSaleItem

		// Find flash sale by product_id
		if err := tx.Table("flash_sales").
			Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("product_id = ?", productID).
			First(&item).Error; err != nil {
			return err
		}

		if item.StockAvailable < req.Quantity {
			return fmt.Errorf("insufficient flash sale stock")
		}

		item.StockAvailable -= req.Quantity
		return tx.Table("flash_sales").Where("id = ?", item.ID).Update("stock_available", item.StockAvailable).Error
	})

	if err != nil {
		if err.Error() == "insufficient flash sale stock" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Insufficient flash sale stock"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Flash sale stock reduced successfully",
	})
}

func purchaseFlashSale(c *gin.Context) {
	var req PurchaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := db.Transaction(func(tx *gorm.DB) error {
		var item FlashSaleItem

		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&item, req.FlashSaleItemID).Error; err != nil {
			return err
		}

		if item.StockAvailable < req.Quantity {
			return fmt.Errorf("insufficient stock")
		}

		item.StockAvailable -= req.Quantity
		return tx.Save(&item).Error
	})

	if err != nil {
		if err.Error() == "insufficient stock" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Insufficient stock"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Purchase successful",
	})
}
