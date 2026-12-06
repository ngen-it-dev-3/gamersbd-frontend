// services/cart.service.ts
import axios from "axios";
import { API_ROOT_URL } from "./apiBase";

const API_URL = API_ROOT_URL;

class CartService {
  private get headers() {
    return {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    };
  }

  async getCart() {
    const response = await axios.get(`${API_URL}/cart`, this.headers);
    return response.data;
  }

  async getCartCount() {
    const response = await axios.get(`${API_URL}/cart/count`, this.headers);
    return response.data;
  }

  async validateCart() {
    const response = await axios.get(`${API_URL}/cart/validate`, this.headers);
    return response.data;
  }

  async addToCart(productId: string, quantity: number, productData: any) {
    const response = await axios.post(
      `${API_URL}/cart/add`,
      { productId, quantity, ...productData },
      this.headers
    );
    return response.data;
  }

  async updateCartItem(itemId: string, quantity: number) {
    const response = await axios.put(
      `${API_URL}/cart/update/${itemId}`,
      { quantity },
      this.headers
    );
    return response.data;
  }

  async removeCartItem(itemId: string) {
    const response = await axios.delete(
      `${API_URL}/cart/remove/${itemId}`,
      this.headers
    );
    return response.data;
  }

  async clearCart() {
    const response = await axios.delete(`${API_URL}/cart/clear`, this.headers);
    return response.data;
  }
}

export default new CartService();