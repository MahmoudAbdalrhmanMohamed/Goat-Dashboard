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
          :placeholder="$t('searchEditors')"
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
            @click="openAddEditorModal"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("addEditor") }}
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
        ref="editorsTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchEditors"
        :loading="load"
      >
        <template v-slot:avatar="{ row: editor }">
          <div class="symbol symbol-50px symbol-circle">
            <img
              :src="editor?.image || '/media/avatars/blank.png'"
              @error="editor.image = '/media/avatars/blank.png'"
              :alt="editor?.username"
            />
          </div>
        </template>

        <!-- Name Column -->
        <template v-slot:username="{ row: editor }">
          <span class="text-dark fw-bold d-block fs-6">{{
            editor?.username || $t("noData")
          }}</span>
        </template>

        <!-- Email Column -->
        <template v-slot:phone="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            editor?.phone || $t("noData")
          }}</span>
        </template>
        <template v-slot:email="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            editor?.email || $t("noData")
          }}</span>
        </template>
        <template v-slot:current_team="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            editor?.current_team || $t("noData")
          }}</span>
        </template>
        <template v-slot:position="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            editor?.position?.name || $t("noData")
          }}</span>
        </template>
        <template v-slot:sport="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            editor?.position?.sport?.name || $t("noData")
          }}</span>
        </template>

        <!-- Join Date Column -->
        <template v-slot:birthday="{ row: editor }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            formatDate(editor?.birthday || Date.now()) || $t("noData")
          }}</span>
        </template>
        <!-- Actions Column -->
        <template v-slot:actions="{ row: editor }">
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
                @click.prevent="viewEditor(editor)"
                class="menu-link px-3 w-full"
              >
                {{ $t("view") }}
              </a>
            </div>
            <!-- <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="editEditor(editor)"
                class="menu-link px-3 w-full"
              >
                {{ $t("edit") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteEditor(editor.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div> -->
          </div>
        </template>
      </Datatable>
    </div>

    <!-- Editor Details Modal -->
    <div
      class="modal fade"
      id="editorDetailsModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">
              {{ currentEditor?.username || $t("noData") }}
            </h2>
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
                  :src="currentEditor?.image || '/media/avatars/blank.png'"
                  :alt="currentEditor.username"
                  class="w-100"
                />
              </div>
              <div>
                <h3 class="fw-bold">
                  {{ currentEditor?.username || $t("noData") }}
                </h3>
                <div class="text-muted">
                  {{ currentEditor?.phone || $t("noData") }}
                </div>
                <div class="text-muted">
                  {{ currentEditor?.current_team || $t("noData") }}
                </div>
              </div>
            </div>
            <div class="separator separator-dashed my-5"></div>
            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("position") }}:</div>
                <div class="text-muted">
                  {{ currentEditor?.position?.name || $t("noData") }}
                </div>
              </div>
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("sport") }}:</div>
                <div class="text-muted">
                  {{ currentEditor?.position?.sport?.name || $t("noData") }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Editor Modal -->
    <div
      class="modal fade"
      id="addEditorModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ $t("addNewEditor") }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveEditor">
              <div class="row mb-5">
                <div class="col-md-6">
                  <label class="form-label">{{ $t("name") }}</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="newEditor.name"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("email") }}</label>
                  <input
                    type="email"
                    class="form-control"
                    v-model="newEditor.email"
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
                    v-model="newEditor.phone"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("specialization") }}</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="newEditor.specialization"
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
                    v-model="newEditor.experience"
                    min="0"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">{{ $t("status") }}</label>
                  <select
                    class="form-select"
                    v-model="newEditor.status"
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
                  v-model="newEditor.certifications"
                  rows="2"
                ></textarea>
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("bio") }}</label>
                <textarea
                  class="form-control"
                  v-model="newEditor.bio"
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
const currentEditor = ref({});
const newEditor = ref({
  username: "",
  email: "",
  phone: "",
  specialization: "",
  experience: 0,
  certifications: "",
  bio: "",
  status: "active",
  avatar: null,
});

let editorDetailsModal = null;
let addEditorModal = null;

// Table headers
const tableHeader = ref([
  {
    columnName: "avatar",
    columnLabel: "avatar",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "username",
    columnLabel: "username",
    sortEnabled: true,
    columnWidth: 250,
  },
  {
    columnName: "phone",
    columnLabel: "phone",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "birthday",
    columnLabel: "birthday",
    sortEnabled: true,
    columnWidth: 120,
  },
  {
    columnName: "current_team",
    columnLabel: "current_team",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "position",
    columnLabel: "position",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "sport",
    columnLabel: "sport",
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
  editorDetailsModal = new Modal(document.getElementById("editorDetailsModal"));
  addEditorModal = new Modal(document.getElementById("addEditorModal"));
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
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor&search=${lowerSearch}`,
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

// View editor details
const viewEditor = (editor) => {
  currentEditor.value = editor;
  editorDetailsModal.show();
};

// Edit editor
const editEditor = (editor) => {
  currentEditor.value = { ...editor };
  newEditor.value = { ...editor };
  addEditorModal.show();
};

// Delete editor
const deleteEditor = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteEditorConfirm"),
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor/${id}`,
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
        throw new Error(errorData.message || t("deleteEditorFailed"));
      }

      // Remove the deleted editor from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: t("deleted"),
        text: t("editorDeletedSuccess"),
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

// Multi delete editors
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteMultipleEditorsConfirm", {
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor/bulk-delete`,
        {
          method: "POST",
          headers: {
            "X-localization": locale.value,
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ editor_ids: selectedIds.value }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("deleteEditorsFailed"));
      }

      // Remove the deleted editors from the table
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
        text: t("editorsDeletedSuccess"),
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

// Open add editor modal
const openAddEditorModal = () => {
  newEditor.value = {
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
  addEditorModal.show();
};

// Handle avatar upload
const handleAvatarUpload = (event) => {
  newEditor.value.avatar = event.target.files[0];
};

// Save new or edited editor
const saveEditor = async () => {
  saving.value = true;

  try {
    const formData = new FormData();
    formData.append("name", newEditor.value.name);
    formData.append("email", newEditor.value.email);
    formData.append("phone", newEditor.value.phone || "");
    formData.append("specialization", newEditor.value.specialization);
    formData.append("experience", newEditor.value.experience);
    formData.append("certifications", newEditor.value.certifications || "");
    formData.append("bio", newEditor.value.bio || "");
    formData.append("status", newEditor.value.status);

    if (newEditor.value.avatar) {
      formData.append("avatar", newEditor.value.avatar);
    }

    const method = currentEditor.value.id ? "PUT" : "POST";
    const url = currentEditor.value.id
      ? `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor/${currentEditor.value.id}`
      : `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor`;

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
      throw new Error(errorData.message || t("saveEditorFailed"));
    }

    const data = await response.json();
    const savedEditor = data.data;

    if (currentEditor.value.id) {
      // Update existing editor in the table
      const index = tableData.value.findIndex(
        (c) => c.id === currentEditor.value.id,
      );
      if (index !== -1) {
        tableData.value[index] = savedEditor;
        filteredData.value = [...tableData.value];
      }
    } else {
      // Add new editor to the table
      tableData.value.unshift(savedEditor);
      filteredData.value = [...tableData.value];
    }

    addEditorModal.hide();

    Swal.fire({
      title: t("success"),
      text: currentEditor.value.id
        ? t("editorUpdatedSuccess")
        : t("editorAddedSuccess"),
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

// Fetch club editors
const fetchEditors = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/admins?role=editor&page=${page}`,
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
      throw new Error(errorData.message || t("fetchEditorsFailed"));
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
fetchEditors();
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
