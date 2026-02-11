package main

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type Product struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       float64   `json:"price"`
	Stock       int       `json:"stock"`
	ImageURL    string    `json:"image_url"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

var db *gorm.DB

func main() {
	dsn := "host=localhost user=flashmart password=flashmart dbname=flashmart port=5432 sslmode=disable TimeZone=Asia/Jakarta"
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		panic("Failed to connect to FlashMart database: " + err.Error())
	}

	db.AutoMigrate(&Product{})

	r := gin.Default()

	r.GET("/products", func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "12"))
		offset := (page - 1) * limit
		excludeFlashSale := c.DefaultQuery("exclude_flash_sale", "true")

		var products []Product
		var total int64

		query := db.Model(&Product{})
		
		if excludeFlashSale == "true" {
			now := time.Now()
			query = query.Where("id NOT IN (SELECT DISTINCT product_id FROM flash_sales WHERE start_time <= ? AND end_time >= ? AND stock_available > 0)", now, now)
		}

		query.Count(&total)
		query.Limit(limit).Offset(offset).Find(&products)

		totalPages := int(total) / limit
		if int(total)%limit > 0 {
			totalPages++
		}

		c.JSON(http.StatusOK, gin.H{
			"products":   products,
			"total":      total,
			"page":       page,
			"limit":      limit,
			"totalPages": totalPages,
		})
	})

	r.GET("/products/:id", func(c *gin.Context) {
		id := c.Param("id")
		var product Product

		if err := db.First(&product, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
			return
		}

		type FlashSale struct {
			FlashPrice      float64 `json:"flash_price"`
			DiscountPercent int     `json:"discount_percent"`
		}
		var flashSale FlashSale
		now := time.Now()
		err := db.Table("flash_sales").
			Select("flash_price, discount_percent").
			Where("product_id = ? AND start_time <= ? AND end_time >= ? AND stock_available > 0", id, now, now).
			First(&flashSale).Error

		response := gin.H{
			"id":          product.ID,
			"name":        product.Name,
			"description": product.Description,
			"price":       product.Price,
			"stock":       product.Stock,
			"image_url":   product.ImageURL,
			"created_at":  product.CreatedAt,
			"updated_at":  product.UpdatedAt,
		}

		if err == nil {
			response["flash_price"] = flashSale.FlashPrice
			response["discount_percent"] = flashSale.DiscountPercent
			response["is_flash_sale"] = true
		}

		c.JSON(http.StatusOK, response)
	})

	// Reduce product stock
	r.PUT("/products/:id/reduce-stock", func(c *gin.Context) {
		id := c.Param("id")
		var req struct {
			Quantity int `json:"quantity" binding:"required,min=1"`
		}

		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var product Product
		if err := db.First(&product, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
			return
		}

		if product.Stock < req.Quantity {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Insufficient stock"})
			return
		}

		product.Stock -= req.Quantity
		db.Save(&product)

		c.JSON(http.StatusOK, gin.H{
			"message": "Stock reduced successfully",
			"product": product,
		})
	})

	println("🚀 Product Service running on :8081")
	r.Run(":8081")
}
