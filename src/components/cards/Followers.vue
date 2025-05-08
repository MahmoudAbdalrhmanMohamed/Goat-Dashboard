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
          :placeholder="$t('searchFollowers')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        ></div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button type="button" class="btn btn-danger" @click="multiDelete">
            {{ $t("removeSelected") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="filteredData"
        :header="tableHeader"
        :checkbox-enabled="true"
        ref="followersTable"
        :loading="load"
      >
        <!-- Avatar Column -->
        <template v-slot:avatar="{ row: follower }">
          <div class="symbol symbol-50px symbol-circle">
            <img
              :src="follower.avatar || '/media/avatars/blank.png'"
              :alt="follower.name"
            />
          </div>
        </template>

        <!-- Name Column -->
        <template v-slot:name="{ row: follower }">
          <span class="text-dark fw-bold d-block fs-6">{{
            follower.name
          }}</span>
        </template>

        <!-- Email Column -->
        <template v-slot:email="{ row: follower }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            follower.email
          }}</span>
        </template>

        <!-- Join Date Column -->
        <template v-slot:joined_at="{ row: follower }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            formatDate(follower.joined_at)
          }}</span>
        </template>

        <!-- Status Column -->
        <template v-slot:status="{ row: follower }">
          <span
            :class="`badge badge-light-${follower.status === 'active' ? 'success' : 'danger'}`"
          >
            {{ follower.status }}
          </span>
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: follower }">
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
                @click.prevent="removeFollower(follower.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("remove") }}
              </a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const load = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);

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
    columnWidth: 200,
  },
  {
    columnName: "email",
    columnLabel: "email",
    sortEnabled: true,
    columnWidth: 250,
  },
  {
    columnName: "joined_at",
    columnLabel: "joinedDate",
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

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

// Filter data based on search
const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    const lowerSearch = search.value.toLowerCase();
    filteredData.value = tableData.value.filter(
      (follower) =>
        follower.name.toLowerCase().includes(lowerSearch) ||
        follower.email.toLowerCase().includes(lowerSearch),
    );
  } else {
    filteredData.value = [...tableData.value];
  }
}, 300);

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

const removeFollower = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("removeFollowerConfirm"),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesRemove"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/followers/${id}`,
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
        throw new Error(errorData.message || t("removeFollowerFailed"));
      }

      // Remove the deleted follower from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: t("removed"),
        text: t("followerRemovedSuccess"),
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

const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("removeMultipleFollowersConfirm", {
      count: selectedIds.value.length,
    }),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesRemove"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/followers/bulk-remove`,
        {
          method: "POST",
          headers: {
            "X-localization": locale.value,
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ follower_ids: selectedIds.value }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("removeFollowersFailed"));
      }

      // Remove the deleted followers from the table
      filteredData.value = filteredData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );
      tableData.value = tableData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: t("removed"),
        text: t("followersRemovedSuccess"),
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

const fetchFollowers = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/followers?page=${page}`,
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
      console.error("Error response:", response.status, errorData);
      throw new Error(errorData.message || t("fetchFollowersFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data];
    filteredData.value = [...tableData.value];

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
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
fetchFollowers();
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

.symbol-circle img {
  border-radius: 50%;
  object-fit: cover;
}
</style>
