package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sync"
	"time"
)

type PurchaseResponse struct {
	Status  string                 `json:"status"`
	Message string                 `json:"message"`
	Data    map[string]interface{} `json:"data"`
	Error   string                 `json:"error"`
}

func main() {
	fmt.Println("🧪 FlashMart Concurrency Test")
	fmt.Println("================================")

	url := "http://localhost:8083/flash-sales/purchase"
	flashSaleItemID := 2
	totalRequests := 50

	fmt.Printf("📊 Test scenario:\n")
	fmt.Printf("   - Product: Flash Sale Item ID %d\n", flashSaleItemID)
	fmt.Printf("   - Initial stock: 10 units\n")
	fmt.Printf("   - Concurrent requests: %d users\n", totalRequests)
	fmt.Printf("   - Expected: Max 10 success, 40 failed (stock habis)\n\n")

	time.Sleep(2 * time.Second)
	fmt.Println("🚀 Starting concurrent requests...")

	var wg sync.WaitGroup
	results := make(chan PurchaseResponse, totalRequests)

	startTime := time.Now()

	// Launch concurrent requests
	for i := 0; i < totalRequests; i++ {
		wg.Add(1)
		go func(reqNum int) {
			defer wg.Done()

			payload := map[string]interface{}{
				"flash_sale_item_id": flashSaleItemID,
				"quantity":           1,
			}

			jsonData, _ := json.Marshal(payload)
			resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonData))

			if err != nil {
				results <- PurchaseResponse{Error: err.Error()}
				return
			}
			defer resp.Body.Close()

			body, _ := io.ReadAll(resp.Body)
			var result PurchaseResponse
			json.Unmarshal(body, &result)
			results <- result
		}(i)
	}

	// Wait for all requests
	wg.Wait()
	close(results)

	duration := time.Since(startTime)

	// Analyze results
	successCount := 0
	failedCount := 0
	stockErrors := 0

	fmt.Println("\n📈 Results:")
	fmt.Println("---")

	for result := range results {
		if result.Status == "success" {
			successCount++
		} else {
			failedCount++
			if result.Error == "Insufficient stock" {
				stockErrors++
			}
		}
	}

	fmt.Printf("✅ Successful purchases: %d\n", successCount)
	fmt.Printf("❌ Failed purchases: %d\n", failedCount)
	fmt.Printf("   - Stock exhausted: %d\n", stockErrors)
	fmt.Printf("   - Other errors: %d\n", failedCount-stockErrors)
	fmt.Printf("⏱️  Duration: %v\n\n", duration)

	// Verification
	fmt.Println("🔍 Verification:")
	if successCount <= 10 && stockErrors >= 40 {
		fmt.Println("✅ PASS: No overselling detected!")
		fmt.Println("   - Stock constraint respected (max 10 sold)")
		fmt.Println("   - Concurrency handled correctly")
	} else {
		fmt.Println("❌ FAIL: Overselling detected or unexpected behavior")
		fmt.Printf("   - Expected max 10 success, got %d\n", successCount)
	}

	fmt.Println("\n🗄️  Checking final database state...")
	resp, _ := http.Get("http://localhost:8083/flash-sales")
	body, _ := io.ReadAll(resp.Body)
	fmt.Printf("   Response: %s\n", string(body))
}
