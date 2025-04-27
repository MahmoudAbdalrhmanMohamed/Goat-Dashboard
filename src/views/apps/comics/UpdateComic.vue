<template>
  <!-- Wrapper -->
  <div v-if="!loading">
    <!-- Form -->
    <el-form
      class="form w-full"
      id="update_comic_form"
      @submit="onSubmitComic"
      :model="formValues"
      :rules="comicSchema"
    >
      <!-- Heading -->
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
          {{ $t("updateComic") }}
        </h1>
      </div>

      <!-- Name -->
      <el-form-item label="Name" prop="name" label-position="top">
        <el-input tabindex="1" v-model="formValues.name" autocomplete="off" />
      </el-form-item>

      <!-- Description -->
      <el-form-item label="Description" label-position="top" prop="description">
        <el-input
          tabindex="2"
          type="textarea"
          v-model="formValues.description"
          :rows="8"
          autocomplete="off"
        />
        <small class="text-gray-500">
          {{ formValues.description.length || 0 }}/50 characters
        </small>
      </el-form-item>

      <!-- Artists (Multi-Select) -->
      <el-form-item label="Artists" label-position="top" prop="artists">
        <el-select
          v-model="formValues.artists"
          multiple
          placeholder="Select Artists"
          size="large"
          filterable
          class="form-control-solid"
          tabindex="3"
        >
          <el-option
            v-for="artist in artists"
            :key="artist.id"
            :label="artist.name[locale]"
            :value="artist.id"
          />
        </el-select>
      </el-form-item>

      <!-- Genres (Multi-Select) -->
      <el-form-item label="Genres" label-position="top" prop="genres">
        <el-select
          v-model="formValues.genres"
          multiple
          filterable
          placeholder="Select Genres"
          size="large"
          class="form-control-solid"
          tabindex="4"
        >
          <el-option
            v-for="genre in genres"
            :key="genre.id"
            :label="genre.name[locale]"
            :value="genre.id"
          />
        </el-select>
      </el-form-item>

      <!-- Publisher (Single Select) -->
      <el-form-item label="Publisher" label-position="top" prop="publisher">
        <el-select
          v-model="formValues.publisher"
          filterable
          placeholder="Select Publisher"
          size="large"
          class="form-control-solid"
          tabindex="5"
        >
          <el-option
            v-for="publisher in publishers"
            :key="publisher.id"
            :label="publisher.name[locale]"
            :value="publisher.id"
          />
        </el-select>
      </el-form-item>

      <!-- Writer (Single Select) -->
      <el-form-item label="Writer" label-position="top" prop="writer">
        <el-select
          v-model="formValues.writer"
          filterable
          placeholder="Select Writer"
          size="large"
          class="form-control-solid"
          tabindex="6"
        >
          <el-option
            v-for="writer in writers"
            :key="writer.id"
            :label="writer.name[locale]"
            :value="writer.id"
          />
        </el-select>
      </el-form-item>

      <!-- Year -->
      <el-form-item label="Year" label-position="top" prop="year">
        <el-input
          tabindex="7"
          type="number"
          v-model="formValues.year"
          autocomplete="off"
        />
      </el-form-item>

      <!-- Image Upload -->
      <el-form-item label="Image" label-position="top" prop="imageFiles">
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
      </el-form-item>

      <!-- Language (Single Select) -->
      <el-form-item label="Language" label-position="top" prop="language">
        <el-select
          v-model="formValues.language"
          placeholder="Select Language"
          size="large"
          filterable
          class="form-control-solid"
          tabindex="8"
        >
          <el-option
            v-for="language in languages"
            :key="language.code"
            :label="language.lang"
            :value="language.code"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="status" label-position="top" prop="status">
        <el-select
          v-model="formValues.status"
          placeholder="Select status"
          size="large"
          filterable
          class="form-control-solid"
          tabindex="8"
        >
          <el-option
            v-for="status in statusOptions"
            :key="status.value"
            :label="status.label"
            :value="status.value"
          />
        </el-select>
      </el-form-item>

      <!-- Actions -->
      <div class="text-center">
        <button
          tabindex="10"
          type="submit"
          ref="submitButton"
          id="kt_update_comic_submit"
          class="btn btn-lg btn-primary w-100 mb-5"
        >
          <span class="indicator-label">{{ $t("updateComic") }}</span>
          <span class="indicator-progress">
            {{ $t("pleaseWait") }}
            <span
              class="spinner-border spinner-border-sm align-middle ms-2"
            ></span>
          </span>
        </button>
      </div>
    </el-form>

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
const statusOptions = [
  { label: "Ongoing", value: "ongoing" },
  { label: "Complete", value: "completed" },
];
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import Swal from "sweetalert2/dist/sweetalert2.js";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const router = useRouter();
const route = useRoute();

const loading = ref(true);
const submitButton = ref(null);
const errorVal = ref(false);
const formValues = ref({
  name: "",
  description: "",
  artists: [],
  genres: [],
  publisher: "",
  writer: "",
  year: "",
  status: "",
  language: "",
  imageFiles: [],
});

const dialogImageUrl = ref("");
const dialogVisible = ref(false);

const artists = ref([]);
const genres = ref([]);
const publishers = ref([]);
const writers = ref([]);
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

const comicSchema = {
  name: [
    { required: true, message: "Name is required", trigger: "blur" },
    { min: 4, message: "Name must be at least 4 characters", trigger: "blur" },
  ],
  description: [
    { required: true, message: "Description is required", trigger: "blur" },
    {
      min: 50,
      message: "Description must be at least 50 characters",
      trigger: "blur",
    },
    {
      max: 2500,
      message: "Description cannot exceed 2500 characters",
      trigger: "blur",
    },
  ],
  artists: [
    {
      required: true,
      message: "At least one artist is required",
      trigger: "change",
    },
  ],
  genres: [
    {
      required: true,
      message: "At least one genre is required",
      trigger: "change",
    },
  ],
  publisher: [
    { required: true, message: "Publisher is required", trigger: "change" },
  ],
  writer: [
    { required: true, message: "Writer is required", trigger: "change" },
  ],
  year: [{ required: true, message: "Year is required", trigger: "blur" }],
  language: [
    { required: true, message: "Language is required", trigger: "change" },
  ],
  status: [
    { required: true, message: "status is required", trigger: "change" },
  ],
};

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

const fetchComicData = async () => {
  try {
    loading.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/comics/${route.params.updateComic}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch comic data.");
    }

    const data = await response.json();
    formValues.value = {
      ...data.data,
      artists: data.data.artists.map((artist) => artist.id),
      genres: data.data.genres.map((genre) => genre.id),
      publisher: data.data.publisher.id,
      writer: data.data.writer.id,
      language: data.data.language_code,
      status: data.data.status,
      imageFiles: data.data.image
        ? [{ url: data.data.image, name: data.data.name }]
        : [],
    };
  } catch (error) {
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
    loading.value = false;
  }
};

const onSubmitComic = async (values) => {
  if (submitButton.value) {
    submitButton.value.disabled = true;
    submitButton.value.setAttribute("data-kt-indicator", "on");
  }

  try {
    loading.value = true;

    // Create a FormData object
    const formData = new FormData();

    // Append text fields to FormData
    formData.append("name", formValues.value.name);
    formData.append("description", formValues.value.description);
    formData.append("year", formValues.value.year);
    formData.append("language_code", formValues.value.language);
    formData.append("status", formValues.value.status);

    // Append arrays (artists and genres)
    formValues.value.artists.forEach((artist) =>
      formData.append("artists[]", artist),
    );
    formValues.value.genres.forEach((genre) =>
      formData.append("genres[]", genre),
    );

    // Append publisher and writer
    formData.append("publisher_id", formValues.value.publisher);
    formData.append("writer_id", formValues.value.writer);

    // Append the image file if a new one is uploaded
    if (
      formValues.value.imageFiles.length > 0 &&
      formValues.value.imageFiles[0].raw
    ) {
      const file = formValues.value.imageFiles[0].raw;
      formData.append("image_file", file);
    }

    // Send the request with FormData
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/comics/${route.params.updateComic}?_method=PUT`,
      {
        method: "POST", // Use PUT or PATCH depending on your API
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formData,
      },
    );

    const data = await response.json();

    if (response.ok && data?.status) {
      Swal.fire({
        text: data.message || "Comic successfully updated!",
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
      throw new Error(data?.message || "Failed to update comic.");
    }
  } catch (error) {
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

const fetchingPublishers = async () => {
  try {
    loading.value = true;
    let allPublishers = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/publishers?page=${page}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch publishers.");
      }

      const data = await response.json();
      allPublishers = [...allPublishers, ...data.data.data];
      totalPages = data.data.meta.total_pages;
      page++;
    } while (page <= totalPages);

    publishers.value = allPublishers;
    loading.value = false;
  } catch (error) {
    console.error("Error fetching publishers:", error);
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
    loading.value = false;
  }
};
const fetchingArtists = async () => {
  try {
    loading.value = true;
    let allArtists = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/artists?page=${page}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch artists.");
      }

      const data = await response.json();
      allArtists = [...allArtists, ...data.data.data];
      totalPages = data.data.meta.total_pages;
      page++;
    } while (page <= totalPages);

    artists.value = allArtists;
    loading.value = false;
  } catch (error) {
    console.error("Error fetching artists:", error);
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
    loading.value = false;
  }
};
const fetchingGeneres = async () => {
  try {
    loading.value = true;
    let allGenres = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/genres?page=${page}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch genres.");
      }

      const data = await response.json();
      allGenres = [...allGenres, ...data.data.data];
      totalPages = data.data.meta.total_pages;
      page++;
    } while (page <= totalPages);

    genres.value = allGenres;
    loading.value = false;
  } catch (error) {
    console.error("Error fetching genres:", error);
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
    loading.value = false;
  }
};
const fetchingWriters = async () => {
  try {
    loading.value = true;
    let allWriters = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/writers?page=${page}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch writers.");
      }

      const data = await response.json();
      allWriters = [...allWriters, ...data.data.data];
      totalPages = data.data.meta.total_pages;
      page++;
    } while (page <= totalPages);

    writers.value = allWriters;
    loading.value = false;
  } catch (error) {
    console.error("Error fetching writers:", error);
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
    loading.value = false;
  }
};

fetchComicData();
fetchingPublishers();
fetchingArtists();
fetchingGeneres();
fetchingWriters();
</script>
