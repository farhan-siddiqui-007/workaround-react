// Import Firebase Messaging scripts
importScripts("https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js");

// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyB9KJGM1cIH0h-C3z8vtmf1PkfXufOoBb4",
    authDomain: "efms-38b12.firebaseapp.com",
    databaseURL: "https://efms-38b12-default-rtdb.firebaseio.com",
    projectId: "efms-38b12",
    storageBucket: "efms-38b12.firebasestorage.app",
    messagingSenderId: "341424178846",
    appId: "1:341424178846:web:a3b769d855b53c07d79d8f"
  };

// Retrieve Firebase Messaging instance
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message: ", payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
