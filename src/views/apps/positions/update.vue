<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <div
          class="mb-10 flex flex-col items-center justify-center md:flex-row gap-4"
        >
          <div class="w-full" v-for="lang in languages" :key="lang.code">
            <!-- Name -->
            <div class="w-full mb-5">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t(`name.${lang.code}`)
              }}</label>
              <el-form-item :prop="`names.${lang.code}`">
                <el-input
                  class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
                  v-model="formData.names[lang.code]"
                  autocomplete="off"
                />
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Status (Single Select) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("sport")
          }}</label>
          <el-form-item prop="sport_id">
            <el-select
              v-model="formData.sport_id"
              placeholder="Select sport"
              size="large"
              class="form-control-solid"
              tabindex="9"
              name="sport"
              filterable
              remote
              :remote-method="fetchingArtists"
              @popup-scroll="fetchMore"
            >
              <el-option
                v-for="sport in sports"
                :key="sport.id"
                :label="sport.name"
                :value="sport.id"
              />
            </el-select>
          </el-form-item>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("update") }}</span>
        <span v-if="loading" class="indicator-progress">
          {{ $t("pleaseWait") }}
          <span
            class="spinner-border spinner-border-sm align-middle ms-2"
          ></span>
        </span>
      </button>
    </el-form>

    <el-dialog v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Swal from "sweetalert2";
import { useFetch } from "@vueuse/core";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();
const statusOptions = [
  { label: "false", value: "false" },
  { label: "true", value: "true" },
];

const languages = [
  { lang: "arabic", code: "ar" },
  { lang: "english", code: "en" },
];

const formData = ref({
  names: {},
  sport_id: "",
});

const rules = ref({
  names: Object.fromEntries(
    languages.map(({ code }) => [
      code,
      {
        required: true,
        message: `${code} Name is required`,
        min: 4,
        trigger: "blur",
      },
    ]),
  ),

  sport: [{ required: true, message: "status is required", trigger: "change" }],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    names: {},
    sport_id: "",
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      // Create a new FormData object
      const payload = {
        name: { ar: "", en: "" },
        sport_id: "",
      };

      // Add names and descriptions
      languages.forEach((lang) => {
        payload.name[lang.code] = formData.value.names[lang.code];
      });
      payload.sport_id = formData.value.sport_id;

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/positions/${route.params.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "positions added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-positions-all" });
      } else {
        throw new Error(data.message || "Failed to add positions.");
      }
    } catch (error) {
      loading.value = false;
      Swal.fire({
        text: error.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Retry",
      });
    }
  });
};

const handleLogoChange = (file) => {
  console.log("File uploaded:", file.name);
  return true;
};

const handleRemove = (file) => {
  console.log("File removed:", file.name);
};

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

const sports = ref([]);
const currentPage = ref(1);
const totalPages = ref(1);
const searchQuery = ref("");

const fetchingArtists = async (search = "") => {
  // Reset on new search
  searchQuery.value = search;
  currentPage.value = 1;

  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=${search}&page=${currentPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    sports.value = data.value.data.data;
    totalPages.value = data.value.data.total_pages;
  } catch (error) {
    console.error("Error fetching sports:", error);
  }
};

const fetchMore = async (event) => {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1;
    try {
      const { data } = await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=${searchQuery.value}&page=${currentPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      sports.value.push(...data.value.data.data);
    } catch (error) {
      console.error("Error fetching more sports:", error);
    }
  }
};
const route = useRoute();
const fetchPublisherData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/positions/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const publisherData = data.data;
      formData.value.names = { ...publisherData.name };
      await fetchingArtists(publisherData.sport.name);
      formData.value.sport_id = publisherData.sport.id;
      loading.value = false;
    } else {
      throw new Error("Failed to fetch positions data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};
fetchPublisherData();
</script>
