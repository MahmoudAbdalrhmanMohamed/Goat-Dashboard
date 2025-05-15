<template>
  <!--begin::Chat drawer-->
  <div
    id="kt_drawer_chat"
    class="bg-body"
    data-kt-drawer="true"
    data-kt-drawer-name="chat"
    data-kt-drawer-activate="true"
    data-kt-drawer-overlay="true"
    data-kt-drawer-width="{default:'300px', 'md': '500px'}"
    data-kt-drawer-direction="end"
    data-kt-drawer-toggle="#kt_drawer_chat_toggle"
    data-kt-drawer-close="#kt_drawer_chat_close"
  >
    <!--begin::Messenger-->
    <div class="card w-100" id="kt_drawer_chat_messenger">
      <!--begin::Card header-->
      <div class="card-header pe-5" id="kt_drawer_chat_messenger_header">
        <!--begin::Title-->
        <div class="card-title">
          <!--begin::User-->
          <div class="d-flex justify-content-center flex-column me-3">
            <a
              href="#"
              class="fs-4 fw-bold text-gray-900 text-hover-primary me-1 mb-2 lh-1"
              >Brian Cox</a
            >

            <!--begin::Info-->
            <div class="mb-0 lh-1">
              <span
                class="badge badge-success badge-circle w-10px h-10px me-1"
              ></span>
              <span class="fs-7 fw-semibold text-gray-500">Active</span>
            </div>
            <!--end::Info-->
          </div>
          <!--end::User-->
        </div>
        <!--end::Title-->

        <!--begin::Card toolbar-->
        <div class="card-toolbar">
          <div
            class="btn btn-sm btn-icon btn-active-icon-primary"
            id="kt_drawer_chat_close"
          >
            <KTIcon icon-name="cross" icon-class="fs-2x" />
          </div>
          <!--end::Close-->
        </div>
        <!--end::Card toolbar-->
      </div>
      <!--end::Card header-->

      <!--begin::Card body-->
      <div class="card-body" id="kt_drawer_chat_messenger_body">
        <!--begin::Messages-->
        <div
          class="scroll-y h-full w-full h-fix"
          ref="messagesRef"
          data-kt-element="messages"
          @scroll="handleScroll"
        >
          <div v-if="loadingTop" class="text-center py-2">
            <span class="spinner-border spinner-border-sm"></span>
          </div>
          <template v-for="(item, index) in messages" :key="index">
            <div class="position-relative">
              <MessageIn
                v-if="item.sender_type === 'user'"
                :data="item"
                @delete="deleteMessage(item.id)"
              />
              <MessageOut
                v-if="item.sender_type === 'admin'"
                :data="item"
                @delete="deleteMessage(item.id)"
              />
            </div>
          </template>
          <div v-if="loading" class="text-center py-2">
            <span class="spinner-border spinner-border-sm"></span>
          </div>
          <div v-if="page >= lastPage" class="text-center py-2">
            <span class="">{{ $t("lastMessage") }}</span>
          </div>
        </div>
        <!--end::Messages-->
      </div>
      <!--end::Card body-->

      <!--begin::Card footer-->
      <div class="card-footer pt-4" id="kt_drawer_chat_messenger_footer">
        <!--begin::Input-->
        <input
          class="form-control form-control-flush mb-3"
          data-kt-element="input"
          placeholder="Type a message"
          v-model="newMessageText"
          @keydown.enter="addNewMessage"
          :disabled="sending"
        />
        <!--end::Input-->

        <!--begin:Toolbar-->
        <div class="d-flex flex-stack">
          <!--begin::Actions-->
          <div class="d-flex align-items-center me-2">
            <!-- <button
              class="btn btn-sm btn-icon btn-active-light-primary me-1"
              type="button"
              data-bs-toggle="tooltip"
              title="Coming soon"
            >
              <i class="bi bi-paperclip fs-3"></i>
            </button>
            <button
              class="btn btn-sm btn-icon btn-active-light-primary me-1"
              type="button"
              data-bs-toggle="tooltip"
              title="Coming soon"
            >
              <i class="bi bi-upload fs-3"></i>
            </button> -->
          </div>
          <!--end::Actions-->

          <!--begin::Send-->
          <button
            @click="addNewMessage"
            class="btn btn-primary"
            type="button"
            data-kt-element="send"
            :disabled="sending || !newMessageText.trim()"
          >
            <span
              v-if="sending"
              class="spinner-border spinner-border-sm"
            ></span>
            {{ sending ? "Sending..." : $t("Send") }}
          </button>
          <!--end::Send-->
        </div>
        <!--end::Toolbar-->
      </div>
      <!--end::Card footer-->
    </div>
    <!--end::Messenger-->
  </div>
  <!--end::Chat drawer-->
</template>

<script setup>
import { ref, onMounted, nextTick, watch, onUnmounted } from "vue";
import MessageIn from "@/components/messenger-parts/MessageInV2.vue";
import MessageOut from "@/components/messenger-parts/MessageOutV2.vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import Echo from "laravel-echo";
import Pusher from "pusher-js";

const { locale } = useI18n();
const route = useRoute();
const messagesRef = ref(null);
const newMessageText = ref("");
const sending = ref(false);
const loading = ref(false);
const loadingTop = ref(false);
const page = ref(1);
const lastPage = ref(1);
const messages = ref([]);
const channel = ref(null);
const pusherInstance = ref(null);
const isScrolling = ref(false);
const prevScrollHeight = ref(0);

const handleScroll = async () => {
  const el = messagesRef.value;
  if (!el || isScrolling.value) return;

  // Check if scrolled to top (for loading older messages)
  if (el.scrollTop < 100 && page.value < lastPage.value && !loadingTop.value) {
    loadingTop.value = true;
    prevScrollHeight.value = el.scrollHeight;

    try {
      const nextPage = page.value + 1;
      const response = await fetchMessages(nextPage);

      if (response.data && response.data.data.length > 0) {
        // Add older messages to the beginning
        messages.value.unshift(...response.data.data);
        page.value = nextPage;

        // Maintain scroll position after loading
        nextTick(() => {
          el.scrollTop = el.scrollHeight - prevScrollHeight.value;
        });
      }
    } catch (error) {
      console.error("Error loading older messages:", error);
    } finally {
      loadingTop.value = false;
    }
  }

  // Check if scrolled to bottom (for auto-scroll to bottom)
  const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
  if (isNearBottom) {
    // You can add logic here if needed when user scrolls to bottom
  }
};

// Get auth token safely
const getAuthToken = () => {
  return localStorage.getItem("authToken") || "";
};

const fetchMessages = async (pageNum = 1) => {
  try {
    const authToken = getAuthToken();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conversations/${route.params.id}/messages?page=${pageNum}`,
      {
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${authToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching messages:", error);
    throw error;
  }
};

// Initialize Pusher safely with error handling
const initializePusher = () => {
  try {
    const authToken = getAuthToken();

    if (pusherInstance.value) {
      pusherInstance.value.disconnect();
    }

    pusherInstance.value = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY, {
      cluster: "eu",
      forceTLS: true,
      authTransport: "ajax",
      authEndpoint: `${import.meta.env.VITE_APP_API_URL_NEW}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "X-localization": locale.value,
        },
      },
    });
    channel.value = pusherInstance.value.subscribe(
      `private-conversation.support.${route.params.id}`,
    );

    //channel.value = pusherInstance.value.subscribe(`conversation.support.1`);

    channel.value.bind("pusher:subscription_error", (status) => {
      console.error("Subscription error:", status);
    });

    channel.value.bind("pusher:subscription_succeeded", () => {
      console.log("Subscribed successfully");
    });

    channel.value.bind("message.sent", (data) => {
      handleNewMessage(data);
    });
  } catch (error) {
    console.error("Pusher init error:", error);
  }
};

// Handle new message from Pusher
const handleNewMessage = (message) => {
  try {
    if (message.sender_type === "user") {
      messages.value.push(message);
    }
    nextTick(() => {
      scrollToBottom();
    });
  } catch (error) {
    console.error("Error handling new message:", error);
  }
};

// Watch for route changes to reinitialize Pusher
watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      initializePusher();
      loadInitialMessages();
    }
  },
);

const loadInitialMessages = async () => {
  try {
    loading.value = true;
    const result = await fetchMessages(1);

    if (result.status && result.data) {
      messages.value = [...result.data.data.reverse()];
      lastPage.value = result.data.meta.total_pages;
      page.value = 1;

      nextTick(() => {
        scrollToBottom();
      });
    }
  } catch (error) {
    console.error("Error loading initial messages:", error);
  } finally {
    loading.value = false;
  }
};

const addNewMessage = async (type = "admin") => {
  if (!newMessageText.value.trim() || sending.value) return;

  try {
    sending.value = true;
    const authToken = getAuthToken();

    // Optimistically add the message
    const tempMessage = {
      id: Date.now().toString(), // temporary ID
      message: newMessageText.value,
      sender_type: type,
      created_at: new Date().toISOString(),
      is_temp: true,
    };

    messages.value.push(tempMessage);
    scrollToBottom();

    // Send via API
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conversations/${route.params.id}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-localization": locale.value,
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          message: newMessageText.value,
        }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to send message");
    }

    newMessageText.value = "";
    const result = await response.json();

    if (result.status) {
      // Remove temp message and add the real one
      messages.value = messages.value.filter((msg) => !msg.is_temp);
      messages.value.push(result.data);
    }
  } catch (error) {
    console.error("Error sending message:", error);
    // Remove temp message if error
    messages.value = messages.value.filter((msg) => !msg.is_temp);
  } finally {
    sending.value = false;
  }
};

const deleteMessage = async (messageId) => {
  try {
    const authToken = getAuthToken();

    // Optimistically remove the message
    messages.value = messages.value.filter((msg) => msg.id !== messageId);

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/messages/${messageId}`,
      {
        method: "DELETE",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${authToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete message");
    }

    const result = await response.json();
    if (!result.status) {
      // If deletion failed, reload messages
      loadInitialMessages();
    }
  } catch (error) {
    console.error("Error deleting message:", error);
    loadInitialMessages();
  }
};

const scrollToBottom = () => {
  if (messagesRef.value) {
    isScrolling.value = true;
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
    // Use a small timeout to ensure scroll completes
    setTimeout(() => {
      isScrolling.value = false;
    }, 100);
  }
};

onMounted(() => {
  initializePusher();
  loadInitialMessages();
});

onUnmounted(() => {
  // Clean up Pusher connection
  if (channel.value) {
    channel.value.unbind_all();
    channel.value.unsubscribe();
  }
  if (pusherInstance.value) {
    pusherInstance.value.disconnect();
  }
});
</script>

<style>
.h-fix {
  height: 65vh !important;
  overflow-y: auto;
}
</style>
