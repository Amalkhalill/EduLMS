import { useEffect, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { API_ORIGIN } from "../../../config/env";

import { useAuth } from "../../auth/context/AuthContext";
import useSchools from "../../school/hooks/useSchools";

import {
  getMyBranding,
  getSchoolBranding,
  updateMyBranding,
  updateSchoolBranding,
  uploadMySchoolLogo,
  uploadSchoolLogo,
} from "../../../api/brandingApi";

import styles from "./Settings.module.css";

const DEFAULT_BRANDING = {
  schoolId: "",
  schoolName: "EduLMS",
  platformName: "EduLMS",
  logoUrl: null,
  primaryColor: "#2563EB",
  secondaryColor: "#0F172A",
  faviconUrl: null,
};

// const API_ORIGIN = "http://localhost:5000";

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

const getSchoolId = (school) =>
  school?.id ?? school?.schoolId ?? "";

const getSchoolName = (school) =>
  school?.name ?? school?.schoolName ?? "Unnamed School";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  fallback;

const getLogoSrc = (logoUrl) => {
  if (!logoUrl) return "";

  if (/^https?:\/\//i.test(logoUrl)) {
    return logoUrl;
  }

  return `${API_ORIGIN}/${logoUrl.replace(/^\/+/, "")}`;
};

function Settings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const isSuperAdmin = user?.role === "super_admin";
  const isSchoolAdmin = user?.role === "admin";
  const canEditBranding = isSuperAdmin || isSchoolAdmin;

  // Super Admin: "platform" ya "school" tab.
  // School Admin hamesha "school" mode mein hota hai.
  const [mode, setMode] = useState(
    isSuperAdmin ? "platform" : "school"
  );

  const isPlatformMode = isSuperAdmin && mode === "platform";

  const {
    schools = [],
    loading: schoolsLoading,
    error: schoolsError,
  } = useSchools({
    enabled: isSuperAdmin,
  });

  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [form, setForm] = useState(DEFAULT_BRANDING);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  // Select the first available school for Super Admin.
  useEffect(() => {
    if (!isSuperAdmin || selectedSchoolId || !schools.length) {
      return;
    }

    const firstSchoolId = getSchoolId(schools[0]);

    if (firstSchoolId) {
      setSelectedSchoolId(firstSchoolId);
    }
  }, [isSuperAdmin, selectedSchoolId, schools]);

  // Har mode ki apni cache key hai, taake data aapas mein na mile.
  let brandingQueryKey;

  if (!isSuperAdmin) {
    brandingQueryKey = ["branding", "settings", "me"];
  } else if (isPlatformMode) {
    brandingQueryKey = ["branding", "platform"];
  } else {
    brandingQueryKey = ["branding", "school", selectedSchoolId];
  }

  // Fetch branding settings.
  const {
    data: branding,
    isPending: brandingLoading,
    isError: brandingIsError,
    error: brandingError,
  } = useQuery({
    queryKey: brandingQueryKey,
    queryFn: async () => {
      // Super Admin ke liye getMyBranding() platform branding deta hai.
      const response =
        isSuperAdmin && !isPlatformMode
          ? await getSchoolBranding(selectedSchoolId)
          : await getMyBranding();

      return (
        response?.data?.data ??
        response?.data ??
        response ??
        null
      );
    },
    enabled:
      canEditBranding &&
      (!isSuperAdmin || isPlatformMode || Boolean(selectedSchoolId)),
    staleTime: 30 * 1000,
  });

  // Load saved branding when the tab or selected school changes.
  useEffect(() => {
    if (!branding) return;

    setForm({
      ...DEFAULT_BRANDING,
      ...branding,
    });

    setSelectedLogo(null);
    setSuccessMessage("");
    setFormError("");
  }, [branding]);

  // Create and release the temporary logo preview URL.
  useEffect(() => {
    if (!selectedLogo) {
      setLogoPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(selectedLogo);
    setLogoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedLogo]);

  const saveMutation = useMutation({
    mutationFn: async (brandingData) => {
      // Platform mode aur School Admin: /branding/me
      // Super Admin school mode: /branding/schools/:id
      if (isSuperAdmin && !isPlatformMode) {
        return updateSchoolBranding(
          selectedSchoolId,
          brandingData
        );
      }

      return updateMyBranding(brandingData);
    },
    onError: (error) => {
      setSuccessMessage("");
      setFormError(
        getErrorMessage(
          error,
          "Failed to save branding settings."
        )
      );
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ file, schoolId }) => {
      if (isSuperAdmin && !isPlatformMode) {
        return uploadSchoolLogo(schoolId, file);
      }

      return uploadMySchoolLogo(file);
    },
    onError: (error) => {
      setSuccessMessage("");
      setFormError(
        getErrorMessage(
          error,
          "Failed to upload logo."
        )
      );
    },
  });

  const isSaving =
    saveMutation.isPending || uploadMutation.isPending;

  const handleModeChange = (nextMode) => {
    if (isSaving || nextMode === mode) return;

    setMode(nextMode);
    setSelectedLogo(null);
    setSuccessMessage("");
    setFormError("");
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccessMessage("");
    setFormError("");
  };

  const handleSchoolChange = (event) => {
    setSelectedSchoolId(event.target.value);
    setSelectedLogo(null);
    setSuccessMessage("");
    setFormError("");
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again.
    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Please select a JPG, PNG, or WebP image.");
      setSuccessMessage("");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFormError("Logo size must be 2 MB or smaller.");
      setSuccessMessage("");
      return;
    }

    setSelectedLogo(file);
    setSuccessMessage("");
    setFormError("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!canEditBranding) return;

    if (isSaving) return;

    if (isSuperAdmin && !isPlatformMode && !selectedSchoolId) {
      setFormError("Please select a school first.");
      return;
    }

    if (
      !HEX_COLOR_PATTERN.test(form.primaryColor) ||
      !HEX_COLOR_PATTERN.test(form.secondaryColor)
    ) {
      setFormError("Please enter valid six-digit HEX colors.");
      setSuccessMessage("");
      return;
    }

    const brandingPayload = {
      primaryColor: form.primaryColor,
      secondaryColor: form.secondaryColor,
    };

    if (isPlatformMode) {
      const trimmedName = String(form.platformName || "").trim();

      if (!trimmedName || trimmedName.length > 100) {
        setFormError(
          "Platform name must be between 1 and 100 characters."
        );
        setSuccessMessage("");
        return;
      }

      brandingPayload.platformName = trimmedName;
    }

    const logoToUpload = selectedLogo;
    const schoolIdToSave = selectedSchoolId;

    setSuccessMessage("");
    setFormError("");

    try {
      // Step 1: Save branding fields.
      await saveMutation.mutateAsync(brandingPayload);

      // Step 2: Upload logo if selected.
      if (logoToUpload) {
        await uploadMutation.mutateAsync({
          file: logoToUpload,
          schoolId: schoolIdToSave,
        });

        setSelectedLogo(null);
      }

      // Step 3: Refresh every branding query
      // (dashboard colors, sidebar, settings).
      await queryClient.invalidateQueries({
        queryKey: ["branding"],
      });

      const subject = isPlatformMode ? "Platform" : "School";

      setSuccessMessage(
        logoToUpload
          ? `${subject} branding and logo saved successfully.`
          : `${subject} branding saved successfully.`
      );

      setFormError("");
    } catch (error) {
      if (!formError) {
        setFormError(
          getErrorMessage(
            error,
            "Could not save all branding changes. Please try again."
          )
        );
      }
    }
  };

  const currentLogo =
    logoPreview || getLogoSrc(form.logoUrl);

  // =====================================================
  // TEACHER / STUDENT
  // =====================================================

  if (!canEditBranding) {
    return (
      <section className={styles.page}>
        <header className={styles.pageHeader}>
          <div>
            <p className={styles.eyebrow}>PREFERENCES</p>
            <h1>Settings</h1>
            <p>
              Branding settings are managed by your school administrator.
            </p>
          </div>
        </header>

        <div className={styles.notice}>
          You can view your school's branding across EduLMS, but you
          cannot change it.
        </div>
      </section>
    );
  }

  // =====================================================
  // LABELS (mode ke hisab se)
  // =====================================================

  const entityLabel = isPlatformMode ? "platform" : "school";

  const schoolLabel = isPlatformMode
    ? form.platformName || "EduLMS"
    : isSuperAdmin
    ? getSchoolName(
        schools.find(
          (school) => getSchoolId(school) === selectedSchoolId
        )
      )
    : form.schoolName || "Your School";

  // =====================================================
  // PAGE HEADER + TABS (hamesha dikhte hain)
  // =====================================================

  const header = (
    <>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>APPEARANCE & IDENTITY</p>
          <h1>Branding Settings</h1>
          <p>
            {isPlatformMode
              ? "Customize the platform identity shown on the Super Admin portal and dashboard."
              : "Customize your school's identity across the EduLMS experience."}
          </p>
        </div>

        <span className={styles.roleBadge}>
          {isSuperAdmin ? "Super Admin" : "School Admin"}
        </span>
      </header>

      {isSuperAdmin && (
        <div
          className={styles.modeTabs}
          role="tablist"
          aria-label="Branding type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isPlatformMode}
            className={`${styles.modeTab} ${
              isPlatformMode ? styles.modeTabActive : ""
            }`}
            onClick={() => handleModeChange("platform")}
            disabled={isSaving}
          >
            Platform branding
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={!isPlatformMode}
            className={`${styles.modeTab} ${
              !isPlatformMode ? styles.modeTabActive : ""
            }`}
            onClick={() => handleModeChange("school")}
            disabled={isSaving}
          >
            School branding
          </button>
        </div>
      )}

      {isSuperAdmin && !isPlatformMode && schools.length > 0 && (
        <div className={styles.schoolSelector}>
          <label htmlFor="branding-school">Select school</label>

          <select
            id="branding-school"
            value={selectedSchoolId}
            onChange={handleSchoolChange}
            disabled={isSaving}
          >
            {schools.map((school) => {
              const id = getSchoolId(school);

              return (
                <option key={id} value={id}>
                  {getSchoolName(school)}
                </option>
              );
            })}
          </select>

          <p>Changes apply only to the selected school.</p>
        </div>
      )}
    </>
  );

  // =====================================================
  // LOADING / ERROR / EMPTY STATES
  // =====================================================

  if (isSuperAdmin && !isPlatformMode) {
    if (schoolsLoading) {
      return (
        <section className={styles.page}>
          {header}
          <div className={styles.stateCard}>
            Loading schools...
          </div>
        </section>
      );
    }

    if (schoolsError) {
      return (
        <section className={styles.page}>
          {header}
          <div className={styles.errorMessage}>
            {typeof schoolsError === "string"
              ? schoolsError
              : getErrorMessage(
                  schoolsError,
                  "Failed to load schools."
                )}
          </div>
        </section>
      );
    }

    if (schools.length === 0) {
      return (
        <section className={styles.page}>
          {header}
          <div className={styles.notice}>
            No schools are available to customize yet.
          </div>
        </section>
      );
    }
  }

  if (brandingLoading) {
    return (
      <section className={styles.page}>
        {header}
        <div className={styles.stateCard}>
          Loading branding settings...
        </div>
      </section>
    );
  }

  if (brandingIsError) {
    return (
      <section className={styles.page}>
        {header}
        <div className={styles.errorMessage}>
          {getErrorMessage(
            brandingError,
            "Failed to load branding settings."
          )}
        </div>
      </section>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <section className={styles.page}>
      {header}

      <div className={styles.settingsGrid}>
        <form className={styles.settingsCard} onSubmit={handleSave}>
          <div className={styles.cardHeader}>
            <div>
              <h2>
                {isPlatformMode ? "Platform identity" : "School identity"}
              </h2>
              <p>Upload a logo and customize your colors.</p>
            </div>

            <span className={styles.cardIcon}>✦</span>
          </div>

          {isPlatformMode && (
            <div className={styles.fieldGroup}>
              <label htmlFor="platformName">Platform name</label>
              <p>Shown on the Super Admin portal and sidebar.</p>

              <div className={styles.colorControl}>
                <input
                  id="platformName"
                  name="platformName"
                  type="text"
                  value={form.platformName || ""}
                  maxLength={100}
                  onChange={handleFieldChange}
                  disabled={isSaving}
                  style={{ textTransform: "none", fontFamily: "inherit" }}
                />
              </div>
            </div>
          )}

          <div className={styles.logoSection}>
            <div className={styles.logoPreview}>
              {currentLogo ? (
                <img src={currentLogo} alt={`${entityLabel} logo preview`} />
              ) : (
                <span className={styles.logoPlaceholder}>
                  {(schoolLabel || "E").charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className={styles.logoControls}>
              <strong>
                {isPlatformMode ? "Platform logo" : "School logo"}
              </strong>
              <p>JPG, PNG or WebP. Maximum file size: 2 MB.</p>

              <label className={styles.uploadButton}>
                Choose image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoChange}
                  disabled={isSaving}
                />
              </label>

              {selectedLogo && (
                <div className={styles.selectedFile}>
                  <span>{selectedLogo.name}</span>

                  <button
                    type="button"
                    onClick={() => setSelectedLogo(null)}
                    disabled={isSaving}
                  >
                    Remove
                  </button>
                </div>
              )}

              <p>
                Your selected logo will upload when you click
                {" "}Save Branding Settings.
              </p>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="primaryColor">Primary color</label>
            <p>Used for primary actions and highlights.</p>

            <div className={styles.colorControl}>
              <input
                id="primaryColor"
                name="primaryColor"
                type="color"
                value={
                  HEX_COLOR_PATTERN.test(form.primaryColor)
                    ? form.primaryColor
                    : DEFAULT_BRANDING.primaryColor
                }
                onChange={handleFieldChange}
                disabled={isSaving}
              />

              <input
                aria-label="Primary HEX color"
                name="primaryColor"
                type="text"
                value={form.primaryColor}
                maxLength={7}
                onChange={handleFieldChange}
                disabled={isSaving}
              />
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="secondaryColor">Secondary color</label>
            <p>Used for dark surfaces and supporting elements.</p>

            <div className={styles.colorControl}>
              <input
                id="secondaryColor"
                name="secondaryColor"
                type="color"
                value={
                  HEX_COLOR_PATTERN.test(form.secondaryColor)
                    ? form.secondaryColor
                    : DEFAULT_BRANDING.secondaryColor
                }
                onChange={handleFieldChange}
                disabled={isSaving}
              />

              <input
                aria-label="Secondary HEX color"
                name="secondaryColor"
                type="text"
                value={form.secondaryColor}
                maxLength={7}
                onChange={handleFieldChange}
                disabled={isSaving}
              />
            </div>
          </div>

          {formError && (
            <div className={styles.errorMessage} role="alert">
              {formError}
            </div>
          )}

          {successMessage && (
            <div className={styles.successMessage} role="status">
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            className={styles.saveButton}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save branding settings"}
          </button>
        </form>

        <aside className={styles.previewCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2>Live preview</h2>
              <p>See how your colors and logo work together.</p>
            </div>

            <span className={styles.previewIndicator}>LIVE</span>
          </div>

          <div
            className={styles.previewWindow}
            style={{
              "--brand-primary": form.primaryColor,
              "--brand-secondary": form.secondaryColor,
            }}
          >
            <div className={styles.previewSidebar}>
              <div className={styles.previewBrand}>
                {currentLogo ? (
                  <img src={currentLogo} alt="" />
                ) : (
                  <span className={styles.previewLogoLetter}>
                    {(schoolLabel || "E").charAt(0).toUpperCase()}
                  </span>
                )}

                <strong>{schoolLabel}</strong>
              </div>

              <div className={styles.previewNavActive}>Dashboard</div>
              <div className={styles.previewNav}>Students</div>
              <div className={styles.previewNav}>Teachers</div>
              <div className={styles.previewNav}>Settings</div>
            </div>

            <div className={styles.previewMain}>
              <p className={styles.previewOverline}>
                {isPlatformMode ? "YOUR PLATFORM" : "YOUR SCHOOL"}
              </p>
              <h3>Welcome back</h3>

              <p className={styles.previewDescription}>
                {isPlatformMode
                  ? "Here is what's happening across your platform today."
                  : "Here is what's happening at your school today."}
              </p>

              <div className={styles.previewStat}>
                <span>Total students</span>
                <strong>1,248</strong>

                <div className={styles.previewProgress}>
                  <span />
                </div>
              </div>

              <button type="button" className={styles.previewAction}>
                View dashboard
              </button>
            </div>
          </div>

          <div className={styles.colorLegend}>
            <div>
              <span style={{ backgroundColor: form.primaryColor }} />
              <p>
                Primary <strong>{form.primaryColor}</strong>
              </p>
            </div>

            <div>
              <span style={{ backgroundColor: form.secondaryColor }} />
              <p>
                Secondary <strong>{form.secondaryColor}</strong>
              </p>
            </div>
          </div>

          <p className={styles.previewNote}>
            This preview reflects unsaved changes. Save your settings to
            store them in the database.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Settings;





// import { useEffect, useState } from "react";
// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";

// import { useAuth } from "../../auth/context/AuthContext";
// import useSchools from "../../school/hooks/useSchools";

// import {
//   getMyBranding,
//   getSchoolBranding,
//   updateMyBranding,
//   updateSchoolBranding,
//   uploadMySchoolLogo,
//   uploadSchoolLogo,
// } from "../../../api/brandingApi";

// import styles from "./Settings.module.css";

// const DEFAULT_BRANDING = {
//   schoolId: "",
//   schoolName: "EduLMS",
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   faviconUrl: null,
// };

// const API_ORIGIN = "http://localhost:5000";

// const getSchoolId = (school) =>
//   school?.id ?? school?.schoolId ?? "";

// const getSchoolName = (school) =>
//   school?.name ?? school?.schoolName ?? "Unnamed School";

// const getErrorMessage = (error, fallback) =>
//   error?.response?.data?.message ||
//   error?.message ||
//   fallback;

// const getLogoSrc = (logoUrl) => {
//   if (!logoUrl) return "";

//   if (/^https?:\/\//i.test(logoUrl)) {
//     return logoUrl;
//   }

//   return `${API_ORIGIN}/${logoUrl.replace(/^\/+/, "")}`;
// };

// function Settings() {
//   const { user } = useAuth();
//   const queryClient = useQueryClient();

//   const isSuperAdmin = user?.role === "super_admin";
//   const isSchoolAdmin = user?.role === "admin";
//   const canEditBranding = isSuperAdmin || isSchoolAdmin;

//   const {
//     schools = [],
//     loading: schoolsLoading,
//     error: schoolsError,
//   } = useSchools({
//     enabled: isSuperAdmin,
//   });

//   const [selectedSchoolId, setSelectedSchoolId] = useState("");
//   const [form, setForm] = useState(DEFAULT_BRANDING);
//   const [selectedLogo, setSelectedLogo] = useState(null);
//   const [logoPreview, setLogoPreview] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const [formError, setFormError] = useState("");

//   // Select the first available school for Super Admin.
//   useEffect(() => {
//     if (!isSuperAdmin || selectedSchoolId || !schools.length) {
//       return;
//     }

//     const firstSchoolId = getSchoolId(schools[0]);

//     if (firstSchoolId) {
//       setSelectedSchoolId(firstSchoolId);
//     }
//   }, [isSuperAdmin, selectedSchoolId, schools]);

//   const brandingQueryKey = isSuperAdmin
//     ? ["branding", "school", selectedSchoolId]
//     : ["branding", "me"];

//   // Fetch branding settings.
//   const {
//     data: branding,
//     isPending: brandingLoading,
//     isError: brandingIsError,
//     error: brandingError,
//   } = useQuery({
//     queryKey: brandingQueryKey,
//     queryFn: async () => {
//       const response = isSuperAdmin
//         ? await getSchoolBranding(selectedSchoolId)
//         : await getMyBranding();

//       const normalizedBranding =
//         response?.data?.data ??
//         response?.data ??
//         response ??
//         null;

//       console.log("Normalized branding:", normalizedBranding);

//       return normalizedBranding;
//     },
//     enabled:
//       canEditBranding &&
//       (!isSuperAdmin || Boolean(selectedSchoolId)),
//     staleTime: 30 * 1000,
//   });

//   // Load saved branding when the selected school changes.
//   useEffect(() => {
//     if (!branding) return;

//     setForm({
//       ...DEFAULT_BRANDING,
//       ...branding,
//     });

//     setSelectedLogo(null);
//     setSuccessMessage("");
//     setFormError("");
//   }, [branding]);

//   // Create and release the temporary logo preview URL.
//   useEffect(() => {
//     if (!selectedLogo) {
//       setLogoPreview("");
//       return undefined;
//     }

//     const previewUrl = URL.createObjectURL(selectedLogo);
//     setLogoPreview(previewUrl);

//     return () => URL.revokeObjectURL(previewUrl);
//   }, [selectedLogo]);

//   const saveMutation = useMutation({
//     mutationFn: async (brandingData) => {
//       if (isSuperAdmin) {
//         return updateSchoolBranding(
//           selectedSchoolId,
//           brandingData
//         );
//       }

//       return updateMyBranding(brandingData);
//     },
//     onError: (error) => {
//       setSuccessMessage("");
//       setFormError(
//         getErrorMessage(
//           error,
//           "Failed to save branding settings."
//         )
//       );
//     },
//   });

//   const uploadMutation = useMutation({
//     mutationFn: async ({ file, schoolId }) => {
//       if (isSuperAdmin) {
//         return uploadSchoolLogo(schoolId, file);
//       }

//       return uploadMySchoolLogo(file);
//     },
//     onError: (error) => {
//       setSuccessMessage("");
//       setFormError(
//         getErrorMessage(
//           error,
//           "Failed to upload school logo."
//         )
//       );
//     },
//   });

//   const handleFieldChange = (event) => {
//     const { name, value } = event.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));

//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleSchoolChange = (event) => {
//     setSelectedSchoolId(event.target.value);
//     setSelectedLogo(null);
//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleLogoChange = (event) => {
//     const file = event.target.files?.[0];

//     // Allow selecting the same file again.
//     event.target.value = "";

//     if (!file) return;

//     const allowedTypes = [
//       "image/jpeg",
//       "image/png",
//       "image/webp",
//     ];

//     if (!allowedTypes.includes(file.type)) {
//       setFormError("Please select a JPG, PNG, or WebP image.");
//       setSuccessMessage("");
//       return;
//     }

//     if (file.size > 2 * 1024 * 1024) {
//       setFormError("Logo size must be 2 MB or smaller.");
//       setSuccessMessage("");
//       return;
//     }

//     setSelectedLogo(file);
//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleSave = async (event) => {
//     event.preventDefault();

//     if (!canEditBranding) return;

//     if (saveMutation.isPending || uploadMutation.isPending) {
//       return;
//     }

//     if (isSuperAdmin && !selectedSchoolId) {
//       setFormError("Please select a school first.");
//       return;
//     }

//     const hexColorPattern = /^#[0-9A-Fa-f]{6}$/;

//     if (
//       !hexColorPattern.test(form.primaryColor) ||
//       !hexColorPattern.test(form.secondaryColor)
//     ) {
//       setFormError("Please enter valid six-digit HEX colors.");
//       setSuccessMessage("");
//       return;
//     }

//     const logoToUpload = selectedLogo;
//     const schoolIdToSave = selectedSchoolId;

//     setSuccessMessage("");
//     setFormError("");

//     try {
//       // Step 1: Save branding colors.
//       await saveMutation.mutateAsync({
//         primaryColor: form.primaryColor,
//         secondaryColor: form.secondaryColor,
//       });

//       // Step 2: Upload logo if selected.
//       if (logoToUpload) {
//         await uploadMutation.mutateAsync({
//           file: logoToUpload,
//           schoolId: schoolIdToSave,
//         });

//         setSelectedLogo(null);
//       }

//       // Step 3: Refresh branding data.
//       await queryClient.invalidateQueries({
//         queryKey: ["branding"],
//       });

//       setSuccessMessage(
//         logoToUpload
//           ? "Branding settings and school logo saved successfully."
//           : "Branding settings saved successfully."
//       );

//       setFormError("");
//     } catch (error) {
//       if (!formError) {
//         setFormError(
//           getErrorMessage(
//             error,
//             "Could not save all branding changes. Please try again."
//           )
//         );
//       }
//     }
//   };

//   const isSaving =
//     saveMutation.isPending || uploadMutation.isPending;

//   const currentLogo =
//     logoPreview || getLogoSrc(form.logoUrl);

//   if (!canEditBranding) {
//     return (
//       <section className={styles.page}>
//         <header className={styles.pageHeader}>
//           <div>
//             <p className={styles.eyebrow}>PREFERENCES</p>
//             <h1>Settings</h1>
//             <p>
//               Branding settings are managed by your school administrator.
//             </p>
//           </div>
//         </header>

//         <div className={styles.notice}>
//           You can view your school's branding across EduLMS, but you
//           cannot change it.
//         </div>
//       </section>
//     );
//   }

//   const isLoading =
//     (isSuperAdmin && schoolsLoading) || brandingLoading;

//   if (isLoading) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.stateCard}>
//           Loading branding settings...
//         </div>
//       </section>
//     );
//   }

//   if (isSuperAdmin && schoolsError) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.errorMessage}>
//           {typeof schoolsError === "string"
//             ? schoolsError
//             : getErrorMessage(
//                 schoolsError,
//                 "Failed to load schools."
//               )}
//         </div>
//       </section>
//     );
//   }

//   if (isSuperAdmin && schools.length === 0) {
//     return (
//       <section className={styles.page}>
//         <header className={styles.pageHeader}>
//           <div>
//             <p className={styles.eyebrow}>APPEARANCE</p>
//             <h1>Branding Settings</h1>
//           </div>
//         </header>

//         <div className={styles.notice}>
//           No schools are available to customize yet.
//         </div>
//       </section>
//     );
//   }

//   if (brandingIsError) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.errorMessage}>
//           {getErrorMessage(
//             brandingError,
//             "Failed to load branding settings."
//           )}
//         </div>
//       </section>
//     );
//   }

//   const schoolLabel = isSuperAdmin
//     ? getSchoolName(
//         schools.find(
//           (school) => getSchoolId(school) === selectedSchoolId
//         )
//       )
//     : form.schoolName || "Your School";

//   return (
//     <section className={styles.page}>
//       <header className={styles.pageHeader}>
//         <div>
//           <p className={styles.eyebrow}>APPEARANCE & IDENTITY</p>
//           <h1>Branding Settings</h1>
//           <p>
//             Customize your school's identity across the EduLMS experience.
//           </p>
//         </div>

//         <span className={styles.roleBadge}>
//           {isSuperAdmin ? "Super Admin" : "School Admin"}
//         </span>
//       </header>

//       {isSuperAdmin && (
//         <div className={styles.schoolSelector}>
//           <label htmlFor="branding-school">Select school</label>

//           <select
//             id="branding-school"
//             value={selectedSchoolId}
//             onChange={handleSchoolChange}
//             disabled={isSaving}
//           >
//             {schools.map((school) => {
//               const id = getSchoolId(school);

//               return (
//                 <option key={id} value={id}>
//                   {getSchoolName(school)}
//                 </option>
//               );
//             })}
//           </select>

//           <p>Changes apply only to the selected school.</p>
//         </div>
//       )}

//       <div className={styles.settingsGrid}>
//         <form className={styles.settingsCard} onSubmit={handleSave}>
//           <div className={styles.cardHeader}>
//             <div>
//               <h2>School identity</h2>
//               <p>Upload a logo and customize your colors.</p>
//             </div>

//             <span className={styles.cardIcon}>✦</span>
//           </div>

//           <div className={styles.logoSection}>
//             <div className={styles.logoPreview}>
//               {currentLogo ? (
//                 <img src={currentLogo} alt="School logo preview" />
//               ) : (
//                 <span className={styles.logoPlaceholder}>
//                   {(schoolLabel || "E").charAt(0).toUpperCase()}
//                 </span>
//               )}
//             </div>

//             <div className={styles.logoControls}>
//               <strong>School logo</strong>
//               <p>JPG, PNG or WebP. Maximum file size: 2 MB.</p>

//               <label className={styles.uploadButton}>
//                 Choose image
//                 <input
//                   type="file"
//                   accept="image/jpeg,image/png,image/webp"
//                   onChange={handleLogoChange}
//                   disabled={isSaving}
//                 />
//               </label>

//               {selectedLogo && (
//                 <div className={styles.selectedFile}>
//                   <span>{selectedLogo.name}</span>

//                   <button
//                     type="button"
//                     onClick={() => setSelectedLogo(null)}
//                     disabled={isSaving}
//                   >
//                     Remove
//                   </button>
//                 </div>
//               )}

//               <p>
//                 Your selected logo will upload when you click
//                 {" "}Save Branding Settings.
//               </p>
//             </div>
//           </div>

//           <div className={styles.fieldGroup}>
//             <label htmlFor="primaryColor">Primary color</label>
//             <p>Used for primary actions and highlights.</p>

//             <div className={styles.colorControl}>
//               <input
//                 id="primaryColor"
//                 name="primaryColor"
//                 type="color"
//                 value={
//                   /^#[0-9A-Fa-f]{6}$/.test(form.primaryColor)
//                     ? form.primaryColor
//                     : DEFAULT_BRANDING.primaryColor
//                 }
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />

//               <input
//                 aria-label="Primary HEX color"
//                 name="primaryColor"
//                 type="text"
//                 value={form.primaryColor}
//                 maxLength={7}
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />
//             </div>
//           </div>

//           <div className={styles.fieldGroup}>
//             <label htmlFor="secondaryColor">Secondary color</label>
//             <p>Used for dark surfaces and supporting elements.</p>

//             <div className={styles.colorControl}>
//               <input
//                 id="secondaryColor"
//                 name="secondaryColor"
//                 type="color"
//                 value={
//                   /^#[0-9A-Fa-f]{6}$/.test(form.secondaryColor)
//                     ? form.secondaryColor
//                     : DEFAULT_BRANDING.secondaryColor
//                 }
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />

//               <input
//                 aria-label="Secondary HEX color"
//                 name="secondaryColor"
//                 type="text"
//                 value={form.secondaryColor}
//                 maxLength={7}
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />
//             </div>
//           </div>

//           {formError && (
//             <div className={styles.errorMessage} role="alert">
//               {formError}
//             </div>
//           )}

//           {successMessage && (
//             <div className={styles.successMessage} role="status">
//               {successMessage}
//             </div>
//           )}

//           <button
//             type="submit"
//             className={styles.saveButton}
//             disabled={isSaving}
//           >
//             {isSaving ? "Saving..." : "Save branding settings"}
//           </button>
//         </form>

//         <aside className={styles.previewCard}>
//           <div className={styles.cardHeader}>
//             <div>
//               <h2>Live preview</h2>
//               <p>See how your colors and logo work together.</p>
//             </div>

//             <span className={styles.previewIndicator}>LIVE</span>
//           </div>

//           <div
//             className={styles.previewWindow}
//             style={{
//               "--brand-primary": form.primaryColor,
//               "--brand-secondary": form.secondaryColor,
//             }}
//           >
//             <div className={styles.previewSidebar}>
//               <div className={styles.previewBrand}>
//                 {currentLogo ? (
//                   <img src={currentLogo} alt="" />
//                 ) : (
//                   <span className={styles.previewLogoLetter}>
//                     {(schoolLabel || "E").charAt(0).toUpperCase()}
//                   </span>
//                 )}

//                 <strong>{schoolLabel}</strong>
//               </div>

//               <div className={styles.previewNavActive}>Dashboard</div>
//               <div className={styles.previewNav}>Students</div>
//               <div className={styles.previewNav}>Teachers</div>
//               <div className={styles.previewNav}>Settings</div>
//             </div>

//             <div className={styles.previewMain}>
//               <p className={styles.previewOverline}>YOUR SCHOOL</p>
//               <h3>Welcome back</h3>

//               <p className={styles.previewDescription}>
//                 Here is what's happening at your school today.
//               </p>

//               <div className={styles.previewStat}>
//                 <span>Total students</span>
//                 <strong>1,248</strong>

//                 <div className={styles.previewProgress}>
//                   <span />
//                 </div>
//               </div>

//               <button type="button" className={styles.previewAction}>
//                 View dashboard
//               </button>
//             </div>
//           </div>

//           <div className={styles.colorLegend}>
//             <div>
//               <span style={{ backgroundColor: form.primaryColor }} />
//               <p>
//                 Primary <strong>{form.primaryColor}</strong>
//               </p>
//             </div>

//             <div>
//               <span style={{ backgroundColor: form.secondaryColor }} />
//               <p>
//                 Secondary <strong>{form.secondaryColor}</strong>
//               </p>
//             </div>
//           </div>

//           <p className={styles.previewNote}>
//             This preview reflects unsaved changes. Save your settings to
//             store them in the database.
//           </p>
//         </aside>
//       </div>
//     </section>
//   );
// }

// export default Settings;

// import { useEffect, useState } from "react";
// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";

// import { useAuth } from "../../auth/context/AuthContext";
// import useSchools from "../../school/hooks/useSchools";

// import {
//   getMyBranding,
//   getSchoolBranding,
//   updateMyBranding,
//   updateSchoolBranding,
//   uploadMySchoolLogo,
//   uploadSchoolLogo,
// } from "../../../api/brandingApi";

// import styles from "./Settings.module.css";

// const DEFAULT_BRANDING = {
//   schoolId: "",
//   schoolName: "EduLMS",
//   logoUrl: null,
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   themeMode: "light",
//   faviconUrl: null,
// };

// const API_ORIGIN = "http://localhost:5000";

// const getBrandingData = (response) =>
//   response?.data?.data ?? response?.data ?? response ?? null;

// const getSchoolId = (school) =>
//   school?.id ?? school?.schoolId ?? "";

// const getSchoolName = (school) =>
//   school?.name ?? school?.schoolName ?? "Unnamed School";

// const getErrorMessage = (error, fallback) =>
//   error?.response?.data?.message ||
//   error?.message ||
//   fallback;

// const getLogoSrc = (logoUrl) => {
//   if (!logoUrl) return "";

//   if (/^https?:\/\//i.test(logoUrl)) {
//     return logoUrl;
//   }

//   return `${API_ORIGIN}/${logoUrl.replace(/^\/+/, "")}`;
// };

// function Settings() {
//   const { user } = useAuth();
//   const queryClient = useQueryClient();

//   const isSuperAdmin = user?.role === "super_admin";
//   const isSchoolAdmin = user?.role === "admin";
//   const canEditBranding = isSuperAdmin || isSchoolAdmin;

//   const {
//     schools = [],
//     loading: schoolsLoading,
//     error: schoolsError,
//   } = useSchools({
//     enabled: isSuperAdmin,
//   });

//   const [selectedSchoolId, setSelectedSchoolId] = useState("");
//   const [form, setForm] = useState(DEFAULT_BRANDING);
//   const [selectedLogo, setSelectedLogo] = useState(null);
//   const [logoPreview, setLogoPreview] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const [formError, setFormError] = useState("");



//   // Select the first available school for Super Admin.
//   useEffect(() => {
//     if (!isSuperAdmin || selectedSchoolId || !schools.length) {
//       return;
//     }

//     const firstSchoolId = getSchoolId(schools[0]);

//     if (firstSchoolId) {
//       setSelectedSchoolId(firstSchoolId);
//     }
//   }, [isSuperAdmin, selectedSchoolId, schools]);

//   const brandingQueryKey = isSuperAdmin
//     ? ["branding", "school", selectedSchoolId]
//     : ["branding", "me"];

//   // const {
//   //   data: branding,
//   //   isPending: brandingLoading,
//   //   isError: brandingIsError,
//   //   error: brandingError,
//   // } = useQuery({
//   //   queryKey: brandingQueryKey,
//   //   queryFn: async () => {
//   //     const response = isSuperAdmin
//   //       ? await getSchoolBranding(selectedSchoolId)
//   //       : await getMyBranding();

//   //     return getBrandingData(response);
//   //   },
//   //   enabled:
//   //     canEditBranding &&
//   //     (!isSuperAdmin || Boolean(selectedSchoolId)),
//   //   staleTime: 30 * 1000,
//   // }); this 2nd change 
//   const {
//   data: branding,
//   isPending: brandingLoading,
//   isError: brandingIsError,
//   error: brandingError,
// } = useQuery({
//   queryKey: brandingQueryKey,
//   queryFn: async () => {
//   const response = isSuperAdmin
//     ? await getSchoolBranding(selectedSchoolId)
//     : await getMyBranding();

//   console.log("Raw branding response:", response);

//   const normalizedBranding =
//     response?.data?.data ??
//     response?.data ??
//     response ??
//     null;

//   console.log("Normalized branding:", normalizedBranding);

//   return normalizedBranding;
// },
//   enabled:
//     canEditBranding &&
//     (!isSuperAdmin || Boolean(selectedSchoolId)),
//   staleTime: 30 * 1000,
// });

//   // Load saved branding when the selected school changes.
//   // useEffect(() => {
//   //   if (!branding) return;

//   //   setForm({
//   //     ...DEFAULT_BRANDING,
//   //     ...branding,
//   //   });

//   //   setSelectedLogo(null);
//   //   setSuccessMessage("");
//   //   setFormError("");
//   // }, [branding]);
//   //this change

// useEffect(() => {
//   if (!branding) return;

//   // API response ke andar se actual branding object nikalo
//   const normalizedBranding =
//     branding?.data?.data ??
//     branding?.data ??
//     branding;

//   console.log("Normalized branding:", normalizedBranding);
//   console.log("Primary color:", normalizedBranding.primaryColor);
//   console.log("Logo URL:", normalizedBranding.logoUrl);

//   setForm({
//     ...DEFAULT_BRANDING,
//     ...normalizedBranding,
//   });

//   setSelectedLogo(null);
//   setSuccessMessage("");
//   setFormError("");
// }, [branding]);



// useEffect(() => {
//   console.log("Updated form state:", form);
//   console.log("Updated primary color:", form.primaryColor);
//   console.log("Updated logo URL:", form.logoUrl);
// }, [form]);


//   // Create and release the temporary logo preview URL.
//   useEffect(() => {
//     if (!selectedLogo) {
//       setLogoPreview("");
//       return undefined;
//     }

//     const previewUrl = URL.createObjectURL(selectedLogo);
//     setLogoPreview(previewUrl);

//     return () => URL.revokeObjectURL(previewUrl);
//   }, [selectedLogo]);

//   const saveMutation = useMutation({
//     mutationFn: async (brandingData) => {
//       if (isSuperAdmin) {
//         return updateSchoolBranding(
//           selectedSchoolId,
//           brandingData
//         );
//       }

//       return updateMyBranding(brandingData);
//     },
//     onError: (error) => {
//       setSuccessMessage("");
//       setFormError(
//         getErrorMessage(
//           error,
//           "Failed to save branding settings."
//         )
//       );
//     },
//   });

//   const uploadMutation = useMutation({
//     mutationFn: async ({ file, schoolId }) => {
//       if (isSuperAdmin) {
//         return uploadSchoolLogo(schoolId, file);
//       }

//       return uploadMySchoolLogo(file);
//     },
//     onError: (error) => {
//       setSuccessMessage("");
//       setFormError(
//         getErrorMessage(
//           error,
//           "Failed to upload school logo."
//         )
//       );
//     },
//   });

//   const handleFieldChange = (event) => {
//     const { name, value } = event.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));

//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleSchoolChange = (event) => {
//     setSelectedSchoolId(event.target.value);
//     setSelectedLogo(null);
//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleLogoChange = (event) => {
//     const file = event.target.files?.[0];

//     // Allow selecting the same file again.
//     event.target.value = "";

//     if (!file) return;

//     const allowedTypes = [
//       "image/jpeg",
//       "image/png",
//       "image/webp",
//     ];

//     if (!allowedTypes.includes(file.type)) {
//       setFormError("Please select a JPG, PNG, or WebP image.");
//       setSuccessMessage("");
//       return;
//     }

//     if (file.size > 2 * 1024 * 1024) {
//       setFormError("Logo size must be 2 MB or smaller.");
//       setSuccessMessage("");
//       return;
//     }

//     setSelectedLogo(file);
//     setSuccessMessage("");
//     setFormError("");
//   };

//   const handleSave = async (event) => {
//     event.preventDefault();

//     if (!canEditBranding) return;

//     if (saveMutation.isPending || uploadMutation.isPending) {
//       return;
//     }

//     if (isSuperAdmin && !selectedSchoolId) {
//       setFormError("Please select a school first.");
//       return;
//     }

//     const hexColorPattern = /^#[0-9A-Fa-f]{6}$/;

//     if (
//       !hexColorPattern.test(form.primaryColor) ||
//       !hexColorPattern.test(form.secondaryColor)
//     ) {
//       setFormError("Please enter valid six-digit HEX colors.");
//       setSuccessMessage("");
//       return;
//     }

//     if (!["light", "dark"].includes(form.themeMode)) {
//       setFormError("Please select a valid theme.");
//       setSuccessMessage("");
//       return;
//     }

//     // Keep a reference to the selected file while requests run.
//     const logoToUpload = selectedLogo;
//     const schoolIdToSave = selectedSchoolId;

//     setSuccessMessage("");
//     setFormError("");

//     try {
//       // Step 1: Save colors and theme.
//       await saveMutation.mutateAsync({
//         primaryColor: form.primaryColor,
//         secondaryColor: form.secondaryColor,
//         themeMode: form.themeMode,
//       });

//       // Step 2: Upload the logo if the user selected one.
//       if (logoToUpload) {
//         await uploadMutation.mutateAsync({
//           file: logoToUpload,
//           schoolId: schoolIdToSave,
//         });

//         setSelectedLogo(null);
//       }

//       // Step 3: Refresh branding data from the server.
//       await queryClient.invalidateQueries({
//         queryKey: ["branding"],
//       });

//       setSuccessMessage(
//         logoToUpload
//           ? "Branding settings and school logo saved successfully."
//           : "Branding settings saved successfully."
//       );
//       setFormError("");
//     } catch (error) {
//       // The mutation displays the specific server error.
//       // Keep the selected file so the user can retry if needed.
//       if (!formError) {
//         setFormError(
//           getErrorMessage(
//             error,
//             "Could not save all branding changes. Please try again."
//           )
//         );
//       }
//     }
//   };

//    const isSaving =
//     saveMutation.isPending || uploadMutation.isPending;

//   const currentLogo =
//     logoPreview || getLogoSrc(form.logoUrl);

//   if (!canEditBranding) {
//     return (
//       <section className={styles.page}>
//         <header className={styles.pageHeader}>
//           <div>
//             <p className={styles.eyebrow}>PREFERENCES</p>
//             <h1>Settings</h1>
//             <p>
//               Branding settings are managed by your school administrator.
//             </p>
//           </div>
//         </header>

//         <div className={styles.notice}>
//           You can view your school's branding across EduLMS, but you
//           cannot change it.
//         </div>
//       </section>
//     );
//   }

//   const isLoading =
//     (isSuperAdmin && schoolsLoading) || brandingLoading;

//   if (isLoading) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.stateCard}>
//           Loading branding settings...
//         </div>
//       </section>
//     );
//   }

//   if (isSuperAdmin && schoolsError) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.errorMessage}>
//           {typeof schoolsError === "string"
//             ? schoolsError
//             : getErrorMessage(
//                 schoolsError,
//                 "Failed to load schools."
//               )}
//         </div>
//       </section>
//     );
//   }

//   if (isSuperAdmin && schools.length === 0) {
//     return (
//       <section className={styles.page}>
//         <header className={styles.pageHeader}>
//           <div>
//             <p className={styles.eyebrow}>APPEARANCE</p>
//             <h1>Branding Settings</h1>
//           </div>
//         </header>

//         <div className={styles.notice}>
//           No schools are available to customize yet.
//         </div>
//       </section>
//     );
//   }

//   if (brandingIsError) {
//     return (
//       <section className={styles.page}>
//         <div className={styles.errorMessage}>
//           {getErrorMessage(
//             brandingError,
//             "Failed to load branding settings."
//           )}
//         </div>
//       </section>
//     );
//   }

//   const schoolLabel = isSuperAdmin
//     ? getSchoolName(
//         schools.find(
//           (school) => getSchoolId(school) === selectedSchoolId
//         )
//       )
//     : form.schoolName || "Your School";

//   return (
//     <section className={styles.page}>
//       <header className={styles.pageHeader}>
//         <div>
//           <p className={styles.eyebrow}>APPEARANCE & IDENTITY</p>
//           <h1>Branding Settings</h1>
//           <p>
//             Customize your school's identity across the EduLMS experience.
//           </p>
//         </div>

//         <span className={styles.roleBadge}>
//           {isSuperAdmin ? "Super Admin" : "School Admin"}
//         </span>
//       </header>

//       {isSuperAdmin && (
//         <div className={styles.schoolSelector}>
//           <label htmlFor="branding-school">Select school</label>

//           <select
//             id="branding-school"
//             value={selectedSchoolId}
//             onChange={handleSchoolChange}
//             disabled={isSaving}
//           >
//             {schools.map((school) => {
//               const id = getSchoolId(school);

//               return (
//                 <option key={id} value={id}>
//                   {getSchoolName(school)}
//                 </option>
//               );
//             })}
//           </select>

//           <p>Changes apply only to the selected school.</p>
//         </div>
//       )}

//       <div className={styles.settingsGrid}>
//         <form className={styles.settingsCard} onSubmit={handleSave}>
//           <div className={styles.cardHeader}>
//             <div>
//               <h2>School identity</h2>
//               <p>Upload a logo and customize your colors.</p>
//             </div>

//             <span className={styles.cardIcon}>✦</span>
//           </div>

//           <div className={styles.logoSection}>
//             <div className={styles.logoPreview}>
//               {currentLogo ? (
//                 <img src={currentLogo} alt="School logo preview" />
//               ) : (
//                 <span className={styles.logoPlaceholder}>
//                   {(schoolLabel || "E").charAt(0).toUpperCase()}
//                 </span>
//               )}
//             </div>

//             <div className={styles.logoControls}>
//               <strong>School logo</strong>
//               <p>JPG, PNG or WebP. Maximum file size: 2 MB.</p>

//               <label className={styles.uploadButton}>
//                 Choose image
//                 <input
//                   type="file"
//                   accept="image/jpeg,image/png,image/webp"
//                   onChange={handleLogoChange}
//                   disabled={isSaving}
//                 />
//               </label>

//               {selectedLogo && (
//                 <div className={styles.selectedFile}>
//                   <span>{selectedLogo.name}</span>

//                   <button
//                     type="button"
//                     onClick={() => setSelectedLogo(null)}
//                     disabled={isSaving}
//                   >
//                     Remove
//                   </button>
//                 </div>
//               )}

//               <p>
//                 Your selected logo will upload when you click
//                 {" "}Save Branding Settings.
//               </p>
//             </div>
//           </div>

//           <div className={styles.fieldGroup}>
//             <label htmlFor="primaryColor">Primary color</label>
//             <p>Used for primary actions and highlights.</p>

//             <div className={styles.colorControl}>
//               <input
//                 id="primaryColor"
//                 name="primaryColor"
//                 type="color"
//                 value={
//                   /^#[0-9A-Fa-f]{6}$/.test(form.primaryColor)
//                     ? form.primaryColor
//                     : DEFAULT_BRANDING.primaryColor
//                 }
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />

//               <input
//                 aria-label="Primary HEX color"
//                 name="primaryColor"
//                 type="text"
//                 value={form.primaryColor}
//                 maxLength={7}
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />
//             </div>
//           </div>

//           <div className={styles.fieldGroup}>
//             <label htmlFor="secondaryColor">Secondary color</label>
//             <p>Used for dark surfaces and supporting elements.</p>

//             <div className={styles.colorControl}>
//               <input
//                 id="secondaryColor"
//                 name="secondaryColor"
//                 type="color"
//                 value={
//                   /^#[0-9A-Fa-f]{6}$/.test(form.secondaryColor)
//                     ? form.secondaryColor
//                     : DEFAULT_BRANDING.secondaryColor
//                 }
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />

//               <input
//                 aria-label="Secondary HEX color"
//                 name="secondaryColor"
//                 type="text"
//                 value={form.secondaryColor}
//                 maxLength={7}
//                 onChange={handleFieldChange}
//                 disabled={isSaving}
//               />
//             </div>
//           </div>

//           <div className={styles.fieldGroup}>
//             <label htmlFor="themeMode">Default theme</label>
//             <p>Choose the preferred appearance for your school.</p>

//             <select
//               id="themeMode"
//               name="themeMode"
//               value={form.themeMode}
//               onChange={handleFieldChange}
//               disabled={isSaving}
//             >
//               <option value="light">Light</option>
//               <option value="dark">Dark</option>
//             </select>
//           </div>

//           {formError && (
//             <div className={styles.errorMessage} role="alert">
//               {formError}
//             </div>
//           )}

//           {successMessage && (
//             <div className={styles.successMessage} role="status">
//               {successMessage}
//             </div>
//           )}

//           <button
//             type="submit"
//             className={styles.saveButton}
//             disabled={isSaving}
//           >
//             {isSaving
//               ? "Saving..."
//               : "Save branding settings"}
//           </button>
//         </form>

//         <aside className={styles.previewCard}>
//           <div className={styles.cardHeader}>
//             <div>
//               <h2>Live preview</h2>
//               <p>See how your colors and logo work together.</p>
//             </div>

//             <span className={styles.previewIndicator}>LIVE</span>
//           </div>

//           <div
//             className={`${styles.previewWindow} ${
//               form.themeMode === "dark" ? styles.previewDark : ""
//             }`}
//             style={{
//               "--brand-primary": form.primaryColor,
//               "--brand-secondary": form.secondaryColor,
//             }}
//           >
//             <div className={styles.previewSidebar}>
//               <div className={styles.previewBrand}>
//                 {currentLogo ? (
//                   <img src={currentLogo} alt="" />
//                 ) : (
//                   <span className={styles.previewLogoLetter}>
//                     {(schoolLabel || "E").charAt(0).toUpperCase()}
//                   </span>
//                 )}

//                 <strong>{schoolLabel}</strong>
//               </div>

//               <div className={styles.previewNavActive}>Dashboard</div>
//               <div className={styles.previewNav}>Students</div>
//               <div className={styles.previewNav}>Teachers</div>
//               <div className={styles.previewNav}>Settings</div>
//             </div>

//             <div className={styles.previewMain}>
//               <p className={styles.previewOverline}>YOUR SCHOOL</p>
//               <h3>Welcome back</h3>

//               <p className={styles.previewDescription}>
//                 Here is what's happening at your school today.
//               </p>

//               <div className={styles.previewStat}>
//                 <span>Total students</span>
//                 <strong>1,248</strong>

//                 <div className={styles.previewProgress}>
//                   <span />
//                 </div>
//               </div>

//               <button type="button" className={styles.previewAction}>
//                 View dashboard
//               </button>
//             </div>
//           </div>

//           <div className={styles.colorLegend}>
//             <div>
//               <span style={{ backgroundColor: form.primaryColor }} />
//               <p>
//                 Primary <strong>{form.primaryColor}</strong>
//               </p>
//             </div>

//             <div>
//               <span style={{ backgroundColor: form.secondaryColor }} />
//               <p>
//                 Secondary <strong>{form.secondaryColor}</strong>
//               </p>
//             </div>
//           </div>

//           <p className={styles.previewNote}>
//             This preview reflects unsaved changes. Save your settings to
//             store them in the database.
//           </p>
//         </aside>
//       </div>
//     </section>
//   );
// }

// export default Settings;
