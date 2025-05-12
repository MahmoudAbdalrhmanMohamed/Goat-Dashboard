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
          <!-- <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button type="button" class="btn btn-danger" @click="multiDelete">
            {{ $t("removeSelected") }}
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
        :checkbox-enabled="false"
        ref="followersTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchFollowers"
        :loading="load"
      >
        <!-- Avatar Column -->
        <template v-slot:avatar="{ row: follower }">
          <div class="symbol symbol-50px symbol-circle">
            <img
              :src="follower?.image || '/media/avatars/blank.png'"
              :alt="follower?.username"
            />
          </div>
        </template>

        <!-- Name Column -->
        <template v-slot:username="{ row: follower }">
          <span class="text-dark fw-bold d-block fs-6">{{
            follower?.username || $t('noData')
          }}</span>
        </template>

        <!-- Email Column -->
        <template v-slot:phone="{ row: follower }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            follower?.phone || $t('noData')
          }}</span>
        </template>
        <template v-slot:email="{ row: follower }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            follower?.email || $t('noData')
          }}</span>
        </template>

        <!-- Join Date Column -->
        <template v-slot:joinedDate="{ row: follower }">
          <span class="text-muted fw-semibold d-block fs-7">{{
            formatDate(follower?.created_at || Date.now()) || $t('noData')
          }}</span>
        </template>
      </Datatable>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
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
const dataVal = ref();
const initaialdataVal = ref();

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
    columnWidth: 200,
  },
  {
    columnName: "phone",
    columnLabel: "phone",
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
    columnName: "email",
    columnLabel: "email",
    sortEnabled: true,
    columnWidth: 100,
  },
]);

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/followers?search=${lowerSearch}`,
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

const fetchFollowers = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/users/${route.params.id}/followers?page=${page}`,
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
    tableData.value = [...data.data.data];
    filteredData.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;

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
