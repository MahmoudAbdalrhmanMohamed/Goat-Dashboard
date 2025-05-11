<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div class="d-flex align-items-center position-relative my-1">
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('searchCoaches')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- <button
            type="button"
            class="btn btn-primary"
            @click="openAddCoachModal"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("addCoach") }}
          </button> -->
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <!-- <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button type="button" class="btn btn-danger" @click="multiDelete">
            {{ $t("deleteSelected") }}
          </button> -->
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="tableData"
        :header="tableHeader"
        :checkbox-enabled="true"
        ref="coachesTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchCoaches"
        :loading="load"
      >
        <!-- Avatar Column -->
        <template v-slot:avatar="{ row: coach }">
          <div class="symbol symbol-50px">
            <img
              :src="coach.image || '/media/avatars/blank.png'"
              :alt="coach.username"
              @error="coach.image = '/media/avatars/blank.png'"
              class="w-100"
            />
          </div>
        </template>

        <!-- Name Column -->
        <template v-slot:name="{ row: coach }">
          <span class="text-dark fw-bold d-block fs-6">{{ coach.name }}</span>
          <span class="text-muted fw-semibold d-block fs-7">{{
            coach.email
          }}</span>
        </template>
        <template v-slot:image="{ row: coach }">
          <img
            :src="coach?.image || '/media/avatars/blank.png'"
            @error="coach.image = '/media/avatars/blank.png'"
            :alt="coach?.username"
          />
        </template>

        <!-- Specialization Column -->
        <template v-slot:specialization="{ row: coach }">
          <span class="text-muted fw-semibold d-block fs-7">
            {{ coach.specialization }}
          </span>
        </template>

        <!-- Experience Column -->
        <template v-slot:experience="{ row: coach }">
          <span class="badge badge-light-primary">
            {{ coach.experience }} {{ $t("years") }}
          </span>
        </template>

        <!-- Join Date Column -->
        <template v-slot:created_at="{ row: coach }">
          <span class="text-muted fw-semibold d-block fs-7">
            {{ formatDate(coach.created_at) }}
          </span>
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: coach }">
          <a
            href="#"
            class="btn btn-sm btn-light btn-active-light-primary"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {{ $t("actions") }}
            <KTIcon icon-name="down" icon-class="fs-5 m-0" />
          </a>
          <div
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="viewCoach(coach)"
                class="menu-link px-3 w-full"
              >
                {{ $t("view") }}
              </a>
            </div>
            <!-- <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="editCoach(coach)"
                class="menu-link px-3 w-full"
              >
                {{ $t("edit") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteCoach(coach.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div> -->
          </div>
        </template>
      </Datatable>
    </div>

    <!-- Coach Details Modal -->
    <div
      class="modal fade"
      id="coachDetailsModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ currentCoach.name }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <div class="d-flex align-items-center mb-7">
              <div class="symbol symbol-100px me-5">
                <img
                  :src="currentCoach.image || '/media/avatars/blank.png'"
                  :alt="currentCoach.name"
                  class="w-100"
                />
              </div>
              <div>
                <h3 class="fw-bold">{{ currentCoach.name }}</h3>
                <div class="text-muted">{{ currentCoach.specialization }}</div>
                <div class="text-muted">{{ currentCoach.email }}</div>
                <div class="text-muted">{{ currentCoach.phone }}</div>
              </div>
            </div>
            <div class="separator separator-dashed my-5"></div>
            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("experience") }}:</div>
                <div class="text-muted">
                  {{ currentCoach.experience }} {{ $t("years") }}
                </div>
              </div>
              <!-- <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("certifications") }}:</div>
                <div class="text-muted">
                  {{ currentCoach.certifications || "N/A" }}
                </div>
              </div> -->
            </div>
            <!-- <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("status") }}:</div>
                <span
                  :class="`badge badge-light-${currentCoach.status === 'active' ? 'success' : 'danger'}`"
                >
                  {{ currentCoach.status }}
                </span>
              </div>
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("joinDate") }}:</div>
                <div class="text-muted">
                  {{ formatDate(currentCoach.created_at) }}
                </div>
              </div>
            </div> -->
            <div class="mb-5">
              <div class="fw-bold mb-2">{{ $t("id") }}:</div>
              <div class="text-muted">{{ currentCoach.id || "N/A" }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Coach Modal -->
    <div class="modal fade" id="addCoachModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ $t("addNewCoach") }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveCoach">
              <div class="row mb-5">
                <div class="col-md-6">
                  <label class="form-label">{{ $t("name") }}</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="newCoach.name"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("email") }}</label>
                  <input
                    type="email"
                    class="form-control"
                    v-model="newCoach.email"
                    required
                  />
                </div>
              </div>

              <div class="row mb-5">
                <div class="col-md-6">
                  <label class="form-label">{{ $t("phone") }}</label>
                  <input
                    type="tel"
                    class="form-control"
                    v-model="newCoach.phone"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("specialization") }}</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="newCoach.specialization"
                    required
                  />
                </div>
              </div>

              <div class="row mb-5">
                <div class="col-md-6">
                  <label class="form-label"
                    >{{ $t("experience") }} ({{ $t("years") }})</label
                  >
                  <input
                    type="number"
                    class="form-control"
                    v-model="newCoach.experience"
                    min="0"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("status") }}</label>
                  <select
                    class="form-select"
                    v-model="newCoach.status"
                    required
                  >
                    <option value="active">{{ $t("active") }}</option>
                    <option value="inactive">{{ $t("inactive") }}</option>
                  </select>
                </div>
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("certifications") }}</label>
                <textarea
                  class="form-control"
                  v-model="newCoach.certifications"
                  rows="2"
                ></textarea>
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("bio") }}</label>
                <textarea
                  class="form-control"
                  v-model="newCoach.bio"
                  rows="3"
                ></textarea>
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("avatar") }}</label>
                <input
                  type="file"
                  class="form-control"
                  accept="image/*"
                  @change="handleAvatarUpload"
                />
              </div>

              <div class="d-flex justify-content-end">
                <button
                  type="button"
                  class="btn btn-light me-3"
                  data-bs-dismiss="modal"
                >
                  {{ $t("cancel") }}
                </button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="saving"
                >
                  <span
                    v-if="saving"
                    class="spinner-border spinner-border-sm"
                  ></span>
                  {{ saving ? $t("saving") : $t("save") }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { Modal } from "bootstrap";

const load = ref(false);
const saving = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const dataVal = ref();
const initaialdataVal = ref();
const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const currentCoach = ref({});
const newCoach = ref({
  name: "",
  email: "",
  phone: "",
  specialization: "",
  experience: 0,
  certifications: "",
  bio: "",
  status: "active",
  avatar: null,
});

let coachDetailsModal = null;
let addCoachModal = null;

// Table headers
const tableHeader = ref([
  {
    columnName: "avatar",
    columnLabel: "avatar",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "name",
    columnLabel: "name",
    sortEnabled: true,
    columnWidth: 250,
  },
  {
    columnName: "specialization",
    columnLabel: "specialization",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "experience",
    columnLabel: "experience",
    sortEnabled: true,
    columnWidth: 120,
  },
  {
    columnName: "created_at",
    columnLabel: "joinDate",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "status",
    columnLabel: "status",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "Actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 125,
  },
]);

// Initialize modals
onMounted(() => {
  coachDetailsModal = new Modal(document.getElementById("coachDetailsModal"));
  addCoachModal = new Modal(document.getElementById("addCoachModal"));
});

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches?search=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.data];
    dataVal.value = data.data.meta.total;
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initaialdataVal.value;
  }
}, 100);

// Filter data based on search
// const debouncedSearch = debounce(async () => {
//   if (search.value.length > 2) {
//     const lowerSearch = search.value.toLowerCase();
//     filteredData.value = tableData.value.filter(
//       (coach) =>
//         coach.name.toLowerCase().includes(lowerSearch) ||
//         coach.email.toLowerCase().includes(lowerSearch) ||
//         coach.specialization.toLowerCase().includes(lowerSearch),
//     );
//   } else {
//     filteredData.value = [...tableData.value];
//   }
// }, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  filteredData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
  });
};

// View coach details
const viewCoach = (coach) => {
  currentCoach.value = coach;
  coachDetailsModal.show();
};

// Edit coach
const editCoach = (coach) => {
  currentCoach.value = { ...coach };
  newCoach.value = { ...coach };
  addCoachModal.show();
};

// Delete coach
const deleteCoach = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteCoachConfirm"),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDelete"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches/${id}`,
        {
          method: "DELETE",
          headers: {
            "X-localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("deleteCoachFailed"));
      }

      // Remove the deleted coach from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: t("deleted"),
        text: t("coachDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: t("error"),
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

// Multi delete coaches
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteMultipleCoachesConfirm", {
      count: selectedIds.value.length,
    }),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDelete"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches/bulk-delete`,
        {
          method: "POST",
          headers: {
            "X-localization": locale.value,
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ coach_ids: selectedIds.value }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("deleteCoachesFailed"));
      }

      // Remove the deleted coaches from the table
      filteredData.value = filteredData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );
      tableData.value = tableData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: t("deleted"),
        text: t("coachesDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: t("error"),
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

// Open add coach modal
const openAddCoachModal = () => {
  newCoach.value = {
    name: "",
    email: "",
    phone: "",
    specialization: "",
    experience: 0,
    certifications: "",
    bio: "",
    status: "active",
    avatar: null,
  };
  addCoachModal.show();
};

// Handle avatar upload
const handleAvatarUpload = (event) => {
  newCoach.value.avatar = event.target.files[0];
};

// Save new or edited coach
const saveCoach = async () => {
  saving.value = true;

  try {
    const formData = new FormData();
    formData.append("name", newCoach.value.name);
    formData.append("email", newCoach.value.email);
    formData.append("phone", newCoach.value.phone || "");
    formData.append("specialization", newCoach.value.specialization);
    formData.append("experience", newCoach.value.experience);
    formData.append("certifications", newCoach.value.certifications || "");
    formData.append("bio", newCoach.value.bio || "");
    formData.append("status", newCoach.value.status);

    if (newCoach.value.avatar) {
      formData.append("avatar", newCoach.value.avatar);
    }

    const method = currentCoach.value.id ? "PUT" : "POST";
    const url = currentCoach.value.id
      ? `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches/${currentCoach.value.id}`
      : `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches`;

    const response = await fetch(url, {
      method,
      headers: {
        "X-localization": locale.value,
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || t("saveCoachFailed"));
    }

    const data = await response.json();
    const savedCoach = data.data;

    if (currentCoach.value.id) {
      // Update existing coach in the table
      const index = tableData.value.findIndex(
        (c) => c.id === currentCoach.value.id,
      );
      if (index !== -1) {
        tableData.value[index] = savedCoach;
        filteredData.value = [...tableData.value];
      }
    } else {
      // Add new coach to the table
      tableData.value.unshift(savedCoach);
      filteredData.value = [...tableData.value];
    }

    addCoachModal.hide();

    Swal.fire({
      title: t("success"),
      text: currentCoach.value.id
        ? t("coachUpdatedSuccess")
        : t("coachAddedSuccess"),
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } catch (error) {
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    saving.value = false;
  }
};

// Fetch club coaches
const fetchCoaches = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/coaches?page=${page}`,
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
      throw new Error(errorData.message || t("fetchCoachesFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;
    filteredData.value = [...tableData.value];

    load.value = false;
  } catch (error) {
    load.value = false;
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Fetch initial data
fetchCoaches();
</script>

<style scoped>
.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

.badge-light-primary {
  background-color: #f1faff;
  color: #009ef7;
}

.symbol img {
  object-fit: cover;
}
</style>
