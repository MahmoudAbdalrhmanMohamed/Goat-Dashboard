<template>
  <div v-if="!loading">
    <div class="text-center">
      <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
        {{ $t("uploadCBRFile") }}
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

      <!-- CBR Upload -->
      <el-form-item prop="file" :error="errors.file">
        <label class="form-label fs-6 fw-bold required text-gray-900">{{
          $t("uploadCBR")
        }}</label>
        <el-upload
          :file-list="fileList"
          :limit="1"
          :auto-upload="false"
          accept=".cbr,.cbz"
          list-type="text"
          :on-change="handleFileChange"
          class="w-full"
        >
          <el-button type="primary">{{ $t("uploadCBR") }}</el-button>
        </el-upload>
      </el-form-item>

      <!-- Progress Bar (shown only during upload) -->
      <div v-if="uploading" class="mb-6">
        <div class="flex justify-between mb-2">
          <span class="text-sm font-medium text-gray-700">
            Uploading: {{ fileName }}
          </span>
          <span class="text-sm font-medium text-gray-700">
            {{ uploadProgress }}%
          </span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div
            class="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
            :style="{ width: uploadProgress + '%' }"
          ></div>
        </div>
        <div class="flex justify-between mt-1">
          <span class="text-xs text-gray-500">
            {{ formatBytes(uploadedBytes) }} of {{ formatBytes(totalBytes) }}
          </span>
          <span class="text-xs text-gray-500"> {{ uploadSpeed }} MB/s </span>
        </div>
      </div>

      <!-- Submit Button -->
      <el-form-item>
        <el-button
          type="primary"
          @click="onSubmitCBR"
          :loading="submitting"
          :disabled="uploading"
          class="w-full h-16 text-lg md:text-2xl"
        >
          {{ uploading ? "Uploading..." : $t("uploadCBRFile") }}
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

// Upload tracking variables
const uploading = ref(false);
const uploadProgress = ref(0);
const uploadedBytes = ref(0);
const totalBytes = ref(0);
const uploadSpeed = ref(0);
const fileName = ref("");
const lastTime = ref(0);
const lastLoaded = ref(0);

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

// Format bytes to human readable format
const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

// Yup validation schema
const schema = yup.object().shape({
  comicId: yup.number().required("Comic Name is required"),
  rank: yup.number().required("Chapter rank is required").positive().integer(),
  date: yup.string().required("Date is required"),
  file: yup
    .mixed()
    .required("CBR file is required")
    .test("fileType", "Please upload a valid CBR/CBZ file", (value) => {
      if (!value) return false;
      const allowedExtensions = [".cbr", ".cbz"];
      const fileName = value.name.toLowerCase();
      return allowedExtensions.some((ext) => fileName.endsWith(ext));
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
  fileName.value = file.name;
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

const onSubmitCBR = async () => {
  submitting.value = true;

  try {
    // Validate the entire form
    await schema.validate(formValues, { abortEarly: false });

    // Clear all errors
    Object.keys(errors).forEach((key) => (errors[key] = ""));

    // Reset upload tracking
    uploading.value = true;
    uploadProgress.value = 0;
    uploadedBytes.value = 0;
    totalBytes.value = formValues.file.size;
    lastTime.value = new Date().getTime();
    lastLoaded.value = 0;

    // Create form data
    const formData = new FormData();
    formData.append("translated_comic_id", formValues.comicId);
    formData.append("rank", formValues.rank);
    formData.append("date", formValues.date);
    formData.append("cbr_file", formValues.file);

    // Create XMLHttpRequest for progress tracking
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener(
      "progress",
      (e) => {
        if (e.lengthComputable) {
          const currentTime = new Date().getTime();
          const timeDiff = (currentTime - lastTime.value) / 1000; // in seconds
          const loadedDiff = e.loaded - lastLoaded.value;

          if (timeDiff > 0) {
            uploadSpeed.value = (loadedDiff / (1024 * 1024) / timeDiff).toFixed(
              2,
            );
          }

          uploadProgress.value = Math.round((e.loaded / e.total) * 100);
          uploadedBytes.value = e.loaded;
          totalBytes.value = e.total;
          lastTime.value = currentTime;
          lastLoaded.value = e.loaded;
        }
      },
      false,
    );

    xhr.open(
      "POST",
      `${import.meta.env.VITE_APP_API_URL_NEW}/chapter-create/cbr`,
      true,
    );
    xhr.setRequestHeader(
      "Authorization",
      `Bearer ${localStorage.getItem("authToken")}`,
    );

    xhr.onload = () => {
      uploading.value = false;

      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);
        if (data?.status) {
          Swal.fire({
            text: data.message || "CBR file successfully uploaded!",
            icon: "success",
            confirmButtonText: "Ok, got it!",
          }).then(() => {
            router.push({ name: "apps-chapters-all" });
          });
        } else {
          throw new Error(data?.message || "Failed to upload CBR file.");
        }
      } else {
        throw new Error(xhr.statusText || "Upload failed");
      }
    };

    xhr.onerror = () => {
      uploading.value = false;
      throw new Error("Network error occurred during upload");
    };

    xhr.send(formData);
  } catch (err) {
    uploading.value = false;
    Swal.fire({
      text: err.message || "Something went wrong!",
      icon: "error",
      confirmButtonText: "Try again!",
    });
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

<style scoped>
/* Add some animation to the progress bar */
.bg-blue-600 {
  background-image: linear-gradient(
    to right,
    #3b82f6,
    #60a5fa,
    #93c5fd,
    #60a5fa,
    #3b82f6
  );
  background-size: 200% 100%;
  animation: gradient 2s ease infinite;
}

@keyframes gradient {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
