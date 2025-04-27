<template>
  <div v-if="!loading">
    <div class="text-center">
      <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
        {{ $t("uploadZipFile") }}
      </h1>
    </div>

    <!-- Form -->
    <el-form
      :model="formValues"
      :rules="rules"
      ref="formRef"
      class="form w-full"
      @validate="onValidate"
    >
      <!-- Comic Name -->
      <el-form-item prop="comicId" :error="errors.comicId">
        <label class="form-label fs-6 fw-bold required text-gray-900">{{
          $t("comicName")
        }}</label>
        <el-select
          v-model="formValues.comicId"
          filterable
          remote
          reserve-keyword
          placeholder="Search for a comic"
          :remote-method="searchComics"
          :loading="searchLoading"
          @change="onComicSelect"
        >
          <el-option
            v-for="comic in comicOptions"
            :key="comic.id"
            :label="comic.full_name"
            :value="comic.id"
          />
        </el-select>
      </el-form-item>

      <!-- Chapter Name -->
      <el-form-item prop="rank" :error="errors.rank">
        <label class="form-label fs-6 fw-bold required text-gray-900">{{
          $t("rank")
        }}</label>
        <el-input-number
          :placeholder="$t('rank')"
          v-model="formValues.rank"
          class="mx-4"
        />
      </el-form-item>

      <!-- Date Picker -->
      <el-form-item prop="date" :error="errors.date">
        <label class="form-label fs-6 fw-bold required text-gray-900">{{
          $t("Date")
        }}</label>
        <el-date-picker
          v-model="formValues.date"
          type="date"
          placeholder="Select a date"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          size="large"
          class="w-full"
        />
      </el-form-item>

      <!-- ZIP Upload -->
      <el-form-item prop="file" :error="errors.file">
        <label class="form-label fs-6 fw-bold required text-gray-900">{{
          $t("uploadZip")
        }}</label>
        <el-upload
          :file-list="fileList"
          :limit="1"
          :auto-upload="false"
          accept=".zip"
          list-type="text"
          :on-change="handleFileChange"
          class="w-full"
        >
          <el-button type="primary">{{ $t("uploadZip") }}</el-button>
        </el-upload>
      </el-form-item>

      <!-- Submit Button -->
      <el-form-item>
        <el-button
          type="primary"
          @click="onSubmitZip"
          :loading="submitting"
          class="w-full h-16 text-lg md:text-2xl"
        >
          {{ $t("uploadZipFile") }}
        </el-button>
      </el-form-item>
    </el-form>
  </div>

  <!-- Loader -->
  <div v-else class="w-full h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import * as yup from "yup";
import Swal from "sweetalert2";
import {
  ElForm,
  ElInput,
  ElInputNumber,
  ElDatePicker,
  ElUpload,
  ElButton,
  ElFormItem,
} from "element-plus";

const router = useRouter();
const formRef = ref(null);
const fileList = ref([]);
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);
const comicOptions = ref([]);

// Form data
const formValues = reactive({
  comicId: null,
  rank: null,
  date: "",
  file: null,
});

const errors = reactive({
  comicId: "",
  rank: "",
  date: "",
  file: "",
});

// Yup validation schema
const schema = yup.object().shape({
  comicId: yup.number().required("Comic Name is required"),
  rank: yup.number().required("Chapter rank is required").positive().integer(),
  date: yup.string().required("Date is required"),
  file: yup
    .mixed()
    .required("ZIP file is required")
    .test("fileType", "Please upload a valid ZIP file", (value) => {
      if (!value) return false;
      const allowedTypes = [
        "application/zip",
        "application/x-zip-compressed",
        "multipart/x-zip",
        "application/x-compressed",
      ];
      return allowedTypes.includes(value.type);
    }),
});

// Convert Yup schema to Element Plus rules
const rules = reactive({
  comicId: [
    {
      validator: (rule, value, callback) => {
        schema
          .validateAt("comicId", { comicId: value })
          .then(() => callback())
          .catch((err) => callback(new Error(err.errors[0])));
      },
    },
  ],
  rank: [
    {
      validator: (rule, value, callback) => {
        schema
          .validateAt("rank", { rank: value })
          .then(() => callback())
          .catch((err) => callback(new Error(err.errors[0])));
      },
    },
  ],
  date: [
    {
      validator: (rule, value, callback) => {
        schema
          .validateAt("date", { date: value })
          .then(() => callback())
          .catch((err) => callback(new Error(err.errors[0])));
      },
    },
  ],
  file: [
    {
      validator: (rule, value, callback) => {
        schema
          .validateAt("file", { file: value })
          .then(() => callback())
          .catch((err) => callback(new Error(err.errors[0])));
      },
    },
  ],
});

const handleFileChange = (file) => {
  fileList.value = [file];
  formValues.file = file.raw;
};

const searchComics = async (query) => {
  if (query.length < 4) return;
  searchLoading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/search-translated-comics?name=${query}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    comicOptions.value = data.data;
  } catch (error) {
    console.error("Error searching comics:", error);
  } finally {
    searchLoading.value = false;
  }
};

const onComicSelect = (value) => {
  formValues.comicId = value;
};

const onValidate = (prop, isValid, errorMsg) => {
  errors[prop] = isValid ? "" : errorMsg;
};

const onSubmitZip = async () => {
  submitting.value = true;

  try {
    // Validate the entire form
    await schema.validate(formValues, { abortEarly: false });

    // Clear all errors
    Object.keys(errors).forEach((key) => (errors[key] = ""));

    // Proceed with submission
    const formData = new FormData();
    formData.append("translated_comic_id", formValues.comicId);
    formData.append("rank", formValues.rank);
    formData.append("date", formValues.date);
    formData.append("zip_file", formValues.file);

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/chapter-create/zip`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formData,
      },
    );

    const data = await response.json();

    if (response.ok && data?.status) {
      Swal.fire({
        text: data.message || "ZIP file successfully uploaded!",
        icon: "success",
        confirmButtonText: "Ok, got it!",
      }).then(() => {
        router.push({ name: "apps-chapters-all" });
      });
    } else {
      throw new Error(data?.message || "Failed to upload ZIP file.");
    }
  } catch (err) {
    if (err.name === "ValidationError") {
      // Handle Yup validation errors
      err.inner.forEach((error) => {
        errors[error.path] = error.message;
      });
    } else {
      Swal.fire({
        text: err.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Try again!",
      });
    }
  } finally {
    submitting.value = false;
  }
};
</script>
