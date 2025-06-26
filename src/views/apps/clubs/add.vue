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
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`password`)
          }}</label>
          <el-form-item :prop="`password`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.password"
              type="password"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`passwordConfirm`)
          }}</label>
          <el-form-item :prop="`passwordConfirm`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.passwordConfirm"
              type="password"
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

        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("sports")
          }}</label>
          <el-form-item prop="sport_id">
            <el-select
              v-model="formData.sport_id"
              :placeholder="$t('select')"
              size="large"
              class="w-full"
              filterable
              remote
              multiple
              :remote-method="fetchSportsOptions"
              :loading="loadingSports"
            >
              <el-option
                v-for="sport in sportsOptions"
                :key="sport.id"
                :label="sport.name"
                :value="sport.id"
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
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("pdf_file")
          }}</label>
          <el-form-item prop="pdf_file">
            <el-upload
              v-model:file-list="formData.pdf_file"
              :limit="1"
              :auto-upload="false"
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
        <span v-if="!loading">{{ $t("add") }}</span>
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
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const statusOptions = [
  { label: "false", value: "false" },
  { label: "true", value: "true" },
];

const { locale, t } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();

const formData = ref({
  name: "",
  description: "",
  email: "",
  password: "",
  passwordConfirm: "",
  status: "",
  sport_id: [],
  image_file: [],
  pdf_file: [],
});

const validatePasswordConfirm = (rule, value, callback) => {
  if (value !== formData.value.password) {
    callback(new Error(t("passwordNotMatch")));
  } else {
    callback();
  }
};

const validateSports = (rule, value, callback) => {
  if (value.length === 0) {
    callback(new Error(t("selectAtLeastOneSport")));
  } else {
    callback();
  }
};

const rules = ref({
  name: [{ required: true, message: t("nameRequired"), trigger: "change" }],
  description: [
    { required: true, message: t("descriptionRequired"), trigger: "change" },
  ],
  email: [{ required: true, message: t("emailRequired"), trigger: "change" }],
  password: [
    { required: true, message: t("passwordRequired"), trigger: "change" },
    { min: 6, message: t("passwordMinLength"), trigger: "change" },
  ],
  passwordConfirm: [
    {
      required: true,
      message: t("passwordConfirmRequired"),
      trigger: "change",
    },
    { validator: validatePasswordConfirm, trigger: "change" },
  ],
  image_file: [
    { required: true, message: t("imageRequired"), trigger: "change" },
  ],
  pdf_file: [{ required: true, message: t("pdfRequired"), trigger: "change" }],
  status: [{ required: true, message: t("statusRequired"), trigger: "change" }],
  sport_id: [{ validator: validateSports, trigger: "change" }],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    name: "",
    description: "",
    status: "",
    email: "",
    password: "",
    sport_id: [],
    passwordConfirm: "",
    image_file: [],
    pdf_file: [],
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
      payload.append("password", formData.value.password);
      payload.append("password_confirmation", formData.value.passwordConfirm);
      payload.append("verified_is", formData.value.status);
      formData.value.sport_id.forEach((i) => payload.append("sports[]", i));
      payload.append("image_file", formData.value.image_file[0].raw);
      payload.append("pdf_file", formData.value.pdf_file[0].raw);

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs`,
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
          text: "clubs added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-clubs-all" });
      } else {
        for (const [field, messages] of Object.entries(data?.errors)) {
          messages.forEach((message) => {
            console.log(`${field}: ${message}`);
            throw new Error(`${field}: ${message}` || "Failed to add clubs.");
          });
        }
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

const sportsOptions = ref([]);
const loadingSports = ref(false);

// Fetch sports options for the select dropdown
const fetchSportsOptions = async (search = "") => {
  try {
    loadingSports.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=${search}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || t("fetchSportsOptionsFailed"));
    }

    const data = await response.json();
    sportsOptions.value = data.data.data;
  } catch (error) {
    console.error("Error fetching sports options:", error);
    sportsOptions.value = [];
  } finally {
    loadingSports.value = false;
  }
};
</script>
