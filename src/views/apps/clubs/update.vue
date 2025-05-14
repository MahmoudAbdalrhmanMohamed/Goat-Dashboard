<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`name`)
          }}</label>
          <el-form-item :prop="`name`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.name"
              autocomplete="off"
            />
          </el-form-item>
        </div>
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`description`)
          }}</label>
          <el-form-item :prop="`description`">
            <el-input
              type="textarea"
              :rows="5"
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.description"
              autocomplete="off"
            />
          </el-form-item>
        </div>
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`email`)
          }}</label>
          <el-form-item :prop="`email`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.email"
              type="email"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Status (Single Select) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("status")
          }}</label>
          <el-form-item prop="status">
            <el-select
              v-model="formData.verified_is"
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

        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("image_file")
          }}</label>
          <el-form-item prop="image_file">
            <el-upload
              v-model:file-list="formData.image_file"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
          </el-form-item>
        </div>
        <div class="fv-row w-full mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("pdf_file")
          }}</label>
          <el-form-item class="w-full" prop="pdf_file">
            <el-upload
              v-model:file-list="formData.pdf_file"
              :limit="1"
              :auto-upload="false"
              class="w-full"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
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
];

const formData = ref({
  name: "",
  description: "",
  email: "",
  verified_is: "",
  image_file: [{}],
  pdf_file: [{}],
});

const rules = ref({
  name: [{ required: true, message: "name is required", trigger: "change" }],

  description: [
    { required: true, message: "description is required", trigger: "change" },
  ],
  email: [{ required: true, message: "email is required", trigger: "change" }],
  image_file: [
    { required: true, message: "image_file is required", trigger: "change" },
  ],
  pdf_file: [
    { required: true, message: "pdf_file is required", trigger: "change" },
  ],
  verified_is: [
    { required: true, message: "verified is required", trigger: "change" },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    name: "",
    description: "",
    verified_is: "",
    email: "",
    image_file: [{}],
    pdf_file: [{}],
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = new FormData();
      payload.append("name", formData.value.name);
      payload.append("description", formData.value.description);
      payload.append("email", formData.value.email);
      payload.append("verified_is", formData.value.verified_is);
      if (formData.value.image_file[0]?.raw) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }
      if (formData.value.pdf_file[0]?.raw) {
        payload.append("pdf_file", formData.value.pdf_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}?_method=PUT`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: payload,
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "clubs updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-clubs-all" });
      } else {
        throw new Error(data.message || "Failed to add clubs.");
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
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const publisherData = data.data;
      formData.value.name = publisherData.name;
      formData.value.verified_is = publisherData.verified_is ? "true" : "false";
      formData.value.description = publisherData.description;
      formData.value.email = publisherData.email;
      formData.value.image_file[0] = {
        url: publisherData.image,
        name: "image",
      };
      formData.value.pdf_file[0] = {
        url: publisherData.file,
        name: "image",
      };
      loading.value = false;
    } else {
      throw new Error("Failed to fetch clubs data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};
fetchPublisherData();
</script>
