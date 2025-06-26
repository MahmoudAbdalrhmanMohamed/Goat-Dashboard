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
          <el-form-item prop="verified_is">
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

        <!-- <div class="fv-row mb-10">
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
              @popup-scroll="fetchSportsOptionsMore"
            >
              <el-option
                v-for="sport in sportsOptions"
                :key="sport.id"
                :label="sport.name"
                :value="sport.id"
              />
            </el-select>
          </el-form-item>
        </div> -->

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
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { t, locale } = useI18n();
const router = useRouter();
const route = useRoute();

const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(false);
const loading = ref(false);

const statusOptions = [
  { label: "false", value: "false" },
  { label: "true", value: "true" },
];

const formData = ref({
  name: "",
  description: "",
  email: "",
  verified_is: "",
  // sport_id: [],
  image_file: [],
  pdf_file: [],
});

// Form validation
const validateSports = (rule, value, callback) => {
  if (!value.length) callback(new Error(t("selectAtLeastOneSport")));
  else callback();
};

const rules = ref({
  name: [{ required: true, message: t("nameRequired"), trigger: "change" }],
  description: [
    { required: true, message: t("descriptionRequired"), trigger: "change" },
  ],
  email: [{ required: true, message: t("emailRequired"), trigger: "change" }],
  image_file: [
    { required: true, message: t("imageRequired"), trigger: "change" },
  ],
  pdf_file: [{ required: true, message: t("pdfRequired"), trigger: "change" }],
  verified_is: [
    { required: true, message: t("statusRequired"), trigger: "change" },
  ],
  // sport_id: [{ validator: validateSports, trigger: "change" }],
});

// Form actions
const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    name: "",
    description: "",
    email: "",
    verified_is: "",
    // sport_id: [],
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
      payload.append("verified_is", formData.value.verified_is);

      // formData.value.sport_id.forEach((id) => {
      //   payload.append("sports[]", id);
      // });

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
          text: t("clubUpdatedSuccessfully"),
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-clubs-all" });
      } else {
        const errors = data?.errors || {};
        for (const [field, messages] of Object.entries(errors)) {
          console.error(`${field}: ${messages.join(", ")}`);
        }
        throw new Error(t("failedToUpdateClub"));
      }
    } catch (error) {
      loading.value = false;
      Swal.fire({
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: t("retry"),
      });
    }
  });
};

// File preview
const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

// Sports options
const loadingSports = ref(false);
const sportsOptions = ref([]);
const currentPage = ref(1);
const totalPages = ref(1);

const fetchSportsOptions = async (search = "") => {
  try {
    loadingSports.value = true;
    const res = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=${search}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await res.json();
    sportsOptions.value = data?.data?.data || [];
    totalPages.value = data?.data?.last_page || 1;
  } catch (e) {
    console.error("Error fetching sports:", e);
  } finally {
    loadingSports.value = false;
  }
};

const fetchSportsOptionsMore = async () => {
  if (currentPage.value >= totalPages.value) return;
  currentPage.value++;
  try {
    const res = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=&page=${currentPage.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await res.json();
    sportsOptions.value.push(...(data?.data?.data || []));
  } catch (e) {
    console.error("Error loading more sports:", e);
  }
};

// Initial data fetch
const fetchClubData = async () => {
  loading.value = true;
  try {
    const res = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await res.json();

    if (!res.ok) throw new Error(t("failedToFetchClubData"));

    const club = data.data;
    formData.value = {
      name: club.name,
      description: club.description,
      email: club.email,
      verified_is: club.verified_is ? "true" : "false",
      sport_id: club.sports?.map((s) => s.id) || [],
      image_file: club.image ? [{ url: club.image, name: "image" }] : [],
      pdf_file: club.file ? [{ url: club.file, name: "file" }] : [],
    };

    // await fetchSportsOptions();
  } catch (e) {
    Swal.fire("Error", e.message, "error");
  } finally {
    loading.value = false;
  }
};

fetchClubData();
</script>
