package handlers

import (
	"bytes"
	"io"
	"net/http"

	"github.com/gorilla/mux"
)

const orderServiceURL = "http://localhost:8082"

func CreateOrder(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(r.Body)

	resp, err := http.Post(orderServiceURL+"/orders", "application/json", bytes.NewBuffer(body))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(resp.StatusCode)
	w.Write(respBody)
}

func GetOrderByID(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id := vars["id"]

	resp, err := http.Get(orderServiceURL + "/orders/" + id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(resp.StatusCode)
	w.Write(body)
}
