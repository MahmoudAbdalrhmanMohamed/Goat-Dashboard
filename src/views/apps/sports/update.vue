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
            $t("status")
          }}</label>
          <el-form-item prop="status">
            <el-select
              v-model="formData.status"
              placeholder="Select Status"
              size="large"
              class="form-control-solid"
              tabindex="9"
              name="status"
            >
              <el-option
                v-for="status in statusOptions"
                :key="status.value"
                :label="status.label"
                :value="status.value"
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
  // { lang: "chinese", code: "zh" },
  // { lang: "indian", code: "hi" },
  // { lang: "italian", code: "it" },
  // { lang: "spanish", code: "es" },
  // { lang: "russian", code: "ru" },
  // { lang: "turkish", code: "tr" },
  // { lang: "french", code: "fr" },
  // { lang: "german", code: "de" },
];

const formData = ref({
  names: {},
  status: "",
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

  status: [
    { required: true, message: "status is required", trigger: "change" },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    names: {},
    status: "",
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = {
        name: { ar: "", en: "" },
        status: "",
      };
      languages.forEach((lang) => {
        payload.name[lang.code] = formData.value.names[lang.code];
      });
      payload.status = formData.value.status === "true" ? true : false;
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/sports/${route.params.id}`,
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
          text: "sport updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-sports-all" });
      } else {
        throw new Error(data.message || "Failed to add sport.");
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

const route = useRoute();
const fetchPublisherData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports/${route.params.id}`,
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
      formData.value.status = publisherData.status;
      loading.value = false;
    } else {
      throw new Error("Failed to fetch sports data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};
fetchPublisherData();
</script>
