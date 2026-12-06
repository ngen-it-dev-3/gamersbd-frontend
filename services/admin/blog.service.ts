import { API_ROOT_URL } from "../apiBase";
import { getStoredAuthToken } from "../imageUpload.service";

const API_URL = `${API_ROOT_URL}/blogs`;

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: {
    name: string;
    avatar: string;
    role: string;
    email: string;
  };
  tags: string[];
  featured: boolean;
  views: number;
  likes: number;
  comments: any[];
  commentCount: number;
  publishedAt: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

const handleResponse = async (response: Response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
};

const getAuthHeaders = () => {
  const token = getStoredAuthToken();
  if (!token) throw new Error("Please sign in again to manage blogs");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export const blogService = {
  async getAllBlogs(params?: any): Promise<Blog[]> {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_URL}${queryParams ? `?${queryParams}` : ''}`;
    const response = await fetch(url);
    const data = await handleResponse(response);
    return data.data;
  },

  async getBlogByIdentifier(identifier: string): Promise<Blog> {
    const response = await fetch(`${API_URL}/${identifier}`);
    const data = await handleResponse(response);
    return data.data;
  },

  async createBlog(blogData: any): Promise<Blog> {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(blogData),
    });
    
    const data = await handleResponse(response);
    return data.data;
  },

  async updateBlog(id: string, blogData: any): Promise<Blog> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(blogData),
    });
    
    const data = await handleResponse(response);
    return data.data;
  },

  async deleteBlog(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    
    await handleResponse(response);
  },

  async likeBlog(id: string): Promise<{ likes: number }> {
    const response = await fetch(`${API_URL}/${id}/like`, {
      method: "POST",
    });
    const data = await handleResponse(response);
    return data.data;
  },
};