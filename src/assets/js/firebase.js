// import { initializeApp } from "firebase/app";
// import { getMessaging, getToken, onMessage } from "firebase/messaging";

// // Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyB9KJGM1cIH0h-C3z8vtmf1PkfXufOoBb4",
//   authDomain: "efms-38b12.firebaseapp.com",
//   databaseURL: "https://efms-38b12-default-rtdb.firebaseio.com",
//   projectId: "efms-38b12",
//   storageBucket: "efms-38b12.firebasestorage.app",
//   messagingSenderId: "341424178846",
//   appId: "1:341424178846:web:a3b769d855b53c07d79d8f",
// };

// // Initialize Firebase app
// let firebaseApp = initializeApp(firebaseConfig);

// // Initialize Firebase Messaging
// let messaging = getMessaging(firebaseApp);

// /**
//  * Request Notification Permission and Get FCM Token
//  */
// export const requestNotificationPermission = async () => {
//   try {
//     const status = Notification.permission;
//     if (status === "granted") {
//       console.log("Notification permission granted.");
//     } else if (status === "default") {
//       const permission = await Notification.requestPermission();
//       if (permission !== "granted") {
//         throw new Error("Notification permission not granted.");
//       }
//     } else {
//       throw new Error("Notification permission blocked.");
//     }

//     const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");

//     // Get FCM Token
//     const fcmToken = await getToken(messaging, {
//       vapidKey: "BLKWJEJyXYomNddM5M-MSCtIe9eboBq5rYadcCqKmUXk-p0rbhxJK-QGDvPEJUMirUdQjzsfOUJM0R1PDQ7OYUw", // Replace with your public VAPID key
//       serviceWorkerRegistration: registration,
//     });

//     if (fcmToken) {
//       console.log("FCM Token:", fcmToken);
//       return fcmToken;
//     } else {
//       console.warn("No registration token available. Request permission to generate one.");
//       return null;
//     }
//   } catch (error) {
//     console.error("An error occurred while retrieving FCM token:", error);
//     throw error;
//   }
// };

// /**
//  * Listen for Incoming Messages
//  */
// export const onForegroundMessage = () => {
//   onMessage(messaging, (payload) => {
//     console.log("Message received in foreground:", payload);
//     // Handle incoming foreground notifications here
//     if (payload.notification) {
//       const { title, body, icon } = payload.notification;

//       if (Notification.permission === "granted") {
//         new Notification(title, {
//           body,
//           icon: icon || "/default-icon.png", // Provide a default icon if none is specified
//         });
//       } else {
//         console.warn("Notification permission not granted.");
//       }
//     } else {
//       console.warn("No notification payload found.");
//     }
//   });
// };
