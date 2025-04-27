<template>
  <!-- Wrapper -->
  <div v-if="!loading">
    <!-- Form -->
    <VForm
      class="form w-full"
      id="add_comic_form"
      @submit="onSubmitComic"
      :validation-schema="comicSchema"
    >
      <!-- Heading -->
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
          {{ $t("addTranslatedComic") }}
        </h1>
      </div>

      <div class="fv-row relative mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("comic")
        }}</label>
        <!-- Comic Name Field -->
        <Field
          tabindex="1"
          class="form-control form-control-lg form-control-solid"
          type="text"
          name="comic_id"
          v-model="dataToSelect.name"
          autocomplete="off"
          @input="fetchComics"
        />

        <!-- Dropdown List -->
        <div v-if="looping.length" class="flex cursor-pointer flex-col gap-2">
          <div
            v-for="dat in looping"
            :key="dat.id"
            @click="selectComic(dat)"
            class="form-control form-control-lg form-control-solid absolute top-full w-full left-0"
          >
            <div class="flex gap-2 items-center">
              <img
                :src="dat.image"
                alt="img"
                class="border rounded h-[30px] w-[20px]"
              />
              {{ dat.full_name }}
            </div>
          </div>
        </div>
      </div>
      <!-- Name -->
      <div class="fv-row mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("name")
        }}</label>
        <div class="relative">
          <Field
            tabindex="1"
            class="form-control form-control-lg form-control-solid"
            type="text"
            name="name"
            autocomplete="off"
          />
        </div>

        <div class="fv-plugins-message-container">
          <div class="fv-help-block">
            <ErrorMessage name="name" />
          </div>
        </div>
      </div>

      <!-- Description -->
      <div class="fv-row mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("description")
        }}</label>
        <Field
          tabindex="2"
          as="textarea"
          class="form-control form-control-lg form-control-solid"
          name="description"
          v-model="formValues.description"
          rows="4"
          autocomplete="off"
        />
        <small class="text-gray-500">
          {{ formValues.description.length || 0 }}/50 characters
        </small>
        <div class="fv-plugins-message-container">
          <div class="fv-help-block">
            <ErrorMessage name="description" />
          </div>
        </div>
      </div>

      <!-- Image Upload -->
      <div class="fv-row mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("image")
        }}</label>
        <el-upload
          v-model:file-list="formValues.imageFiles"
          class="upload-demo"
          :limit="1"
          :auto-upload="false"
          list-type="picture-card"
          :on-change="handleImageChange"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
        >
          <el-button type="primary">{{ $t("uploadImage") }}</el-button>
          <template v-if="errorVal" #tip>
            <div class="el-upload__tip text-red-500">
              {{ $t("invalidImageError") }}
            </div>
          </template>
        </el-upload>
      </div>

      <!-- Language (Single Select) -->
      <div class="fv-row mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("language")
        }}</label>
        <Field name="language" v-slot="{ field }">
          <el-select
            v-model="formValues.language"
            v-bind="field"
            placeholder="Select Language"
            size="large"
            class="form-control-solid"
            tabindex="8"
            name="language"
          >
            <el-option
              v-for="language in languages"
              :key="language.code"
              :label="language.lang"
              :value="language.code"
            />
          </el-select>
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="language" />
            </div>
          </div>
        </Field>
      </div>

      <!-- Actions -->
      <div class="text-center">
        <button
          tabindex="10"
          type="submit"
          ref="submitButton"
          id="kt_add_comic_submit"
          class="btn btn-lg btn-primary w-100 mb-5"
        >
          <span class="indicator-label">{{ $t("addTranslatedComic") }}</span>
          <span class="indicator-progress">
            {{ $t("pleaseWait") }}
            <span
              class="spinner-border spinner-border-sm align-middle ms-2"
            ></span>
          </span>
        </button>
      </div>
    </VForm>

    <!-- Image Preview Dialog -->
    <el-dialog v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>
  <div v-else class="w-full h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import Swal from "sweetalert2/dist/sweetalert2.js";
import { Field, Form as VForm, ErrorMessage } from "vee-validate";
import * as Yup from "yup";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import { debounce } from "lodash";

const { locale } = useI18n();

const loading = ref(false);
const router = useRouter();
const submitButton = ref(null);
const errorVal = ref(false);
const formValues = ref({
  imageFiles: [],
  artists: [],
  genres: [],
  description: "",
  publisher: "",
  writer: "",
  language: "",
  status: "", // Add status field
});

const dialogImageUrl = ref("");
const dialogVisible = ref(false);

const languages = [
  { lang: "arabic", code: "ar" },
  { lang: "english", code: "en" },
  { lang: "chinese", code: "zh" },
  { lang: "indian", code: "hi" },
  { lang: "italian", code: "it" },
  { lang: "spanish", code: "es" },
  { lang: "russian", code: "ru" },
  { lang: "turkish", code: "tr" },
  { lang: "french", code: "fr" },
  { lang: "german", code: "de" },
];

const comicSchema = Yup.object().shape({
  comic_id: Yup.string()
    .required("comic is required")
    .min(3, "comic must be at least 3 characters")
    .label("comic"),
  name: Yup.string()
    .required("Name is required")
    .min(4, "name must be at least 4 characters")
    .label("Name"),
  description: Yup.string()
    .max(2500, "Description cannot exceed 2500 characters")
    .min(50, "description must be at least 50 characters")
    .required("Description is required")
    .label("Description"),
  language: Yup.string().required("Language is required").label("Language"),
});

// Image Handlers
const handleImageChange = (file) => {
  if (file.size / 1024 / 1024 > 3) {
    errorVal.value = true;
    return false;
  }
  errorVal.value = false;
  return true;
};

const handleRemove = () => {
  errorVal.value = false;
};

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

// Submit Handler
const onSubmitComic = async (values) => {
  if (submitButton.value) {
    submitButton.value.disabled = true;
    submitButton.value.setAttribute("data-kt-indicator", "on");
  }

  try {
    loading.value = true;

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("comic_id", dataToSelect.value.comic_id);
    formData.append("description", values.description);
    formData.append("year", values.year);
    formData.append("language_code", values.language);

    if (formValues.value.imageFiles.length > 0) {
      const file = formValues.value.imageFiles[0].raw;
      formData.append("image_file", file);
    } else {
      throw new Error("Image is required");
    }

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/translated-comics`,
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
        text: data.message || "Comic successfully added!",
        icon: "success",
        buttonsStyling: false,
        confirmButtonText: "Ok, got it!",
        heightAuto: false,
        customClass: {
          confirmButton: "btn fw-semibold btn-light-primary",
        },
      }).then(() => {
        router.push({ name: "apps-comics-all" });
      });
    } else {
      throw new Error(data?.message || "Failed to add comic.");
    }
  } catch (error) {
    loading.value = false;

    Swal.fire({
      text: error.message || "Something went wrong!",
      icon: "error",
      buttonsStyling: false,
      confirmButtonText: "Try again!",
      heightAuto: false,
      customClass: {
        confirmButton: "btn fw-semibold btn-light-danger",
      },
    });
  } finally {
    if (submitButton.value) {
      submitButton.value.removeAttribute("data-kt-indicator");
      submitButton.value.disabled = false;
      loading.value = false;
    }
  }
};

const dataToSelect = ref({
  name: "",
  comic_id: null,
});
const looping = ref([]);
const isSelecting = ref(false); // Flag to prevent API calls after selection

const fetchComics = debounce(async (event) => {
  if (isSelecting.value) {
    isSelecting.value = false;
    return;
  }

  const searchQuery = event.target.value;
  if (searchQuery.length > 2) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/search-comics-orginal?name=${encodeURIComponent(searchQuery)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );
      const data = await response.json();
      looping.value = data.data;
    } catch (error) {
      console.error("Error fetching comics:", error);
    }
  } else {
    looping.value = [];
  }
}, 500);

const selectComic = (dat) => {
  isSelecting.value = true;
  dataToSelect.value.name = dat.full_name;
  dataToSelect.value.comic_id = dat.id;
  looping.value = [];
};
</script>
