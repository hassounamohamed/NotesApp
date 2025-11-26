import { ID, Account } from "react-native-appwrite";
import { Alert } from "react-native";
import client from "./appwrite-config";

class AuthService {
  // Reference to Appwrite Account service
  account;

  constructor() {
    this.account = new Account(client);
  }

  // Register a new user
  async createAccount(email, password, name) {
    try {
      // Create a new account using Appwrite SDK
      const userAccount = await this.account.create(
        ID.unique(), // Generate a unique ID
        email,
        password,
        name
      );

      // If account creation is successful, automatically log the user in
      if (userAccount) {
        return this.login(email, password);
      } else {
        return userAccount;
      }
    } catch (error) {
      // Log full error details to help diagnose Appwrite responses
      try {
        console.error("Error creating account:", error);
        console.error("Appwrite error details:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      } catch (e) {
        console.error("Error serializing Appwrite error:", e);
      }
      // Detect Appwrite invalid origin error and show actionable guidance
      const msg = (error && (error.message || error.msg || error.code)) || "";
      if (typeof msg === "string" && msg.toLowerCase().includes("invalid origin")) {
        Alert.alert(
          "Appwrite: Invalid Origin",
          "Your client origin is not registered in the Appwrite project.\n\nIf you're running the app with Expo Go, register an Android platform with package name 'host.exp.exponent' in the Appwrite console. For a standalone Android build, register your app package (e.g. com.example.notesapp) and add the SHA-1 fingerprint from your keystore."
        );
        throw new Error(
          "Appwrite Invalid Origin: register Android client (host.exp.exponent for Expo Go) in Appwrite console"
        );
      }

      throw error;
    }
  }

  // Log in an existing user
  async login(email, password) {
    try {
      // Create an email session using Appwrite SDK
      return await this.account.createEmailPasswordSession(email, password);
    } catch (error) {
      // Log full error details to help diagnose Appwrite responses
      try {
        console.error("Error logging in:", error);
        console.error("Appwrite error details:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      } catch (e) {
        console.error("Error serializing Appwrite error:", e);
      }
      const msg = (error && (error.message || error.msg || error.code)) || "";
      if (typeof msg === "string" && msg.toLowerCase().includes("invalid origin")) {
        Alert.alert(
          "Appwrite: Invalid Origin",
          "Login blocked: register your Android client in Appwrite console.\n\nIf using Expo Go, add package 'host.exp.exponent'.\nFor standalone apps, add your app package name and SHA-1 fingerprint."
        );
        throw new Error(
          "Appwrite Invalid Origin: register Android client (host.exp.exponent for Expo Go) in Appwrite console"
        );
      }

      throw error;
    }
  }

  // Get current session/user
  async getCurrentUser() {
    try {
      // Get current account information
      return await this.account.get();
    } catch (error) {
      console.error("Error getting current user:", error);
      return null; // Return null if no user is logged in
    }
  }

  // Log out the current user
  async logout() {
    try {
      // Delete all sessions for the current user
      return await this.account.deleteSession("current");
    } catch (error) {
      console.error("Error logging out:", error);
      throw error;
    }
  }
}

const authService = new AuthService();
export default authService;
