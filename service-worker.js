const SW_VERSION = "kens-jobs-fcm-scope-v3";

importScripts(
  "https://www.gstatic.com/firebasejs/12.11.0/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/12.11.0/firebase-messaging-compat.js"
);

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBK8rLM-6L3a1PycWKS4S6jeoNlV282SJg",
  authDomain: "kensington-work-orders.firebaseapp.com",
  projectId: "kensington-work-orders",
  storageBucket: "kensington-work-orders.firebasestorage.app",
  messagingSenderId: "707805815423",
  appId: "1:707805815423:web:59a8744b54ea34e5aa554a"
};

firebase.initializeApp(
  FIREBASE_CONFIG
);

const messaging =
  firebase.messaging();

self.addEventListener(
  "install",
  function(event) {
    console.log(
      "[Service Worker] Installing:",
      SW_VERSION
    );

    self.skipWaiting();
  }
);

self.addEventListener(
  "activate",
  function(event) {
    console.log(
      "[Service Worker] Activated:",
      SW_VERSION
    );

    event.waitUntil(
      self.clients.claim()
    );
  }
);

messaging.onBackgroundMessage(
  function(payload) {
    console.log(
      "[Service Worker] Firebase background message:",
      payload
    );

    const notification =
      payload.notification || {};

    const data =
      payload.data || {};

    const title =
      notification.title ||
      data.title ||
      "Kensington Work Orders";

     const options = {
     body:
     notification.body ||
     data.body ||
     "You have a new Work Order.",
    
     icon: "./thing.png",
    
     badge: "./smallthing.png",
    
     data: {
     url:
     data.url ||
     "./"
     },
    
     tag:
     data.tag ||
     "kens-work-order",
    
     renotify: true
     };


    return self.registration.showNotification(
      title,
      options
    );
  }
);

self.addEventListener(
  "notificationclick",
  function(event) {
    event.notification.close();

    const notificationData =
      event.notification.data || {};

    // Build the destination inside this service worker's own scope.
    // The same code therefore works under /testing/ and /jobs/.
    // Never follow a cross-environment URL supplied by a push payload.
    const scopeUrl = new URL(self.registration.scope);
    let workOrderNumber = "";
    try {
      const suppliedUrl = new URL(notificationData.url || "./", scopeUrl);
      workOrderNumber = suppliedUrl.searchParams.get("job") || "";
    } catch (error) {
      console.warn("[Service Worker] Invalid notification URL; opening app root.");
    }
    const targetUrl = new URL(
      workOrderNumber ? "?job=" + encodeURIComponent(workOrderNumber) : "./",
      scopeUrl
    ).href;

    event.waitUntil(
      self.clients
        .matchAll({
          type: "window",
          includeUncontrolled: true
        })
        .then(function(windowClients) {
          for (
            let index = 0;
            index < windowClients.length;
            index += 1
          ) {
            const client =
              windowClients[index];

            if (
              client.url === targetUrl &&
              "focus" in client
            ) {
              return client.focus();
            }
          }

          if (
            self.clients.openWindow
          ) {
            return self.clients.openWindow(
              targetUrl
            );
          }

          return null;
        })
    );
  }
);
