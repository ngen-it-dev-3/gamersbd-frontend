import React, { useState, useEffect } from "react";
import {
  HomeSettings,
  SliderSlide,
  HeroOffer,
  PromoCard,
  FreeResourceItem,
} from "@/types/admin/homeSettings.types";
import { homeSettingsService } from "@/services/admin/homeSettings.service";
import { uploadImage } from "@/services/imageUpload.service";
import { useTheme } from "../../context/ThemeContext";

const isSafeResourceUrl = (value: string): boolean =>
  (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value);

export const useHomePageController = () => {
  const { theme: currentTheme, mounted: themeMounted, toggleTheme } = useTheme();
  const isDarkMode = themeMounted && currentTheme === "dark";
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<
    | "slider"
    | "offers"
    | "partners"
    | "promo1"
    | "promo2"
    | "catalogue"
    | "free-resources"
  >("slider");
  const [initialData, setInitialData] = useState<HomeSettings | null>(null);
  const [hasChanges, setHasChanges] = useState<boolean>(false);

  const [formData, setFormData] = useState<HomeSettings>({
    hero: {
      slider: {
        enabled: true,
        slides: [],
        settings: {
          autoplay: true,
          autoplaySpeed: 5000,
          showArrows: true,
          height: "580px",
        },
      },
      offers: [],
      backgroundImg: "",
      characterImg: "",
      partnerLogos: [],
      sidebarPromos: [],
    },
    promotionalSection: {
      title: "Featured Offers",
      enabled: true,
      cards: [],
    },
    promotionalSectionTwo: {
      title: "More Offers",
      enabled: true,
      cards: [],
    },
    catalogueSection: {
      enabled: true,
      image: "",
      badge: "New Arrivals",
      badgeIcon: "sparkles",
      title: "Discover Your",
      coloredTitle: "Ultimate Gaming",
      description:
        "Explore our massive collection of premium games, accessories, and exclusive merchandise.",
      primaryBtn: {
        text: "Go to Catalog",
        url: "/categories",
      },
      secondaryBtn: {
        text: "Shop Now",
        url: "/shop",
      },
      stats: {
        customerCount: "2k+",
        rating: 4.8,
      },
    },
    offersSection: {
      title: "Latest Offers",
      cards: [],
    },
    ctaBanner: {
      mainHeading: "",
      coloredHeading: "",
      description: "",
      featuredGameCovers: [],
      stats: {
        customerCount: "2k+",
        rating: 4.8,
      },
      primaryBtn: { text: "", url: "" },
      secondaryBtn: { text: "", url: "" },
    },
    freeResources: {
      enabled: true,
      title: "Free Games & Resources",
      description: "",
      items: [],
    },
  });

  // Form states for adding new items
  const [newPartnerLogo, setNewPartnerLogo] = useState<string>("");
  const [newGameCover, setNewGameCover] = useState<string>("");

  // Slider states
  const [newSliderSlide, setNewSliderSlide] = useState<SliderSlide>({
    url: "",
    alt: "",
    link: "/shop",
    order: 0,
  });
  const [editingSliderSlide, setEditingSliderSlide] = useState<{
    index: number;
    data: SliderSlide;
  } | null>(null);

  // Hero Offer states
  const [newHeroOffer, setNewHeroOffer] = useState<HeroOffer>({
    image: "",
    imageBg: "bg-purple-100",
    title: "",
    description: "",
    linkText: "Shop Now",
    linkUrl: "/shop",
    order: 0,
  });
  const [editingHeroOffer, setEditingHeroOffer] = useState<{
    index: number;
    data: HeroOffer;
  } | null>(null);

  // Promo Card states
  const [newPromoCard, setNewPromoCard] = useState<PromoCard>({
    gameTitle: "",
    badge: "",
    badgeColor: "purple",
    image: "",
    heading: "",
    description: "",
    linkText: "Learn More",
    linkUrl: "/shop",
    order: 0,
  });
  const [editingPromoCard, setEditingPromoCard] = useState<{
    index: number;
    data: PromoCard;
    section: "promotionalSection" | "promotionalSectionTwo";
  } | null>(null);

  const [newPromoCardTwo, setNewPromoCardTwo] = useState<PromoCard>({
    gameTitle: "",
    badge: "",
    badgeColor: "blue",
    image: "",
    heading: "",
    description: "",
    linkText: "Learn More",
    linkUrl: "/shop",
    order: 0,
  });

  // Image upload states
  const [uploadingImage, setUploadingImage] = useState<{
    field: string;
    index?: number;
    section?: string;
  } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePreviewField, setImagePreviewField] = useState<string | null>(null);

  useEffect(() => {
    if (!imagePreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => {
    fetchHomeSettings();
  }, []);

  useEffect(() => {
    if (initialData) {
      const hasChanges =
        JSON.stringify(initialData) !== JSON.stringify(formData);
      setHasChanges(hasChanges);
    }
  }, [formData, initialData]);

  const fetchHomeSettings = async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await homeSettingsService.getSettings();
      const normalizedData: HomeSettings = {
        ...data,
        freeResources: {
          enabled: data.freeResources?.enabled ?? true,
          title: data.freeResources?.title ?? "Free Games & Resources",
          description: data.freeResources?.description ?? "",
          items: data.freeResources?.items ?? [],
        },
      };
      setFormData(normalizedData);
      setInitialData(normalizedData);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch home settings";
      setError(errorMessage);
      console.error("Error fetching settings:", err);
    } finally {
      setLoading(false);
    }
  };

  // Resize large promotional images before uploading them.
  const compressImage = (
    file: File,
    maxWidth: number = 1200,
    quality: number = 0.8,
  ): Promise<File> => {
    return new Promise((resolve, reject) => {
      const sourceUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(sourceUrl);
        try {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Unable to process the selected image");
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Unable to compress the selected image"));
                return;
              }
              resolve(new File([blob], "upload.jpg", { type: "image/jpeg" }));
            },
            "image/jpeg",
            quality,
          );
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error("Unable to read the selected image"));
      };
      img.src = sourceUrl;
    });
  };

  // Handle image upload with compression
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string,
    index?: number,
    section?: string,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size should be less than 10MB");
      return;
    }

    if (field === "partnerLogo") setNewPartnerLogo("");
    setError(null);
    setSuccess(null);
    setUploadingImage({ field, index, section });
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setImagePreviewField(field);
    let uploadSucceeded = false;

    try {
      const imageUrl = await uploadImage(await compressImage(file, 1200, 0.8));

      if (field === "sliderImage" && index !== undefined) {
        const updatedSlides = [...formData.hero.slider.slides];
        updatedSlides[index] = { ...updatedSlides[index], url: imageUrl };
        setFormData((prev: HomeSettings) => ({
          ...prev,
          hero: {
            ...prev.hero,
            slider: {
              ...prev.hero.slider,
              slides: updatedSlides,
            },
          },
        }));
        setHasChanges(true);
      } else if (field === "newSliderImage") {
        setNewSliderSlide((previous) => ({ ...previous, url: imageUrl }));
      } else if (field === "heroOfferImage" && index !== undefined) {
        const updatedOffers = [...formData.hero.offers];
        updatedOffers[index] = { ...updatedOffers[index], image: imageUrl };
        setFormData((prev: HomeSettings) => ({
          ...prev,
          hero: { ...prev.hero, offers: updatedOffers },
        }));
        setHasChanges(true);
      } else if (field === "newHeroOfferImage") {
        setNewHeroOffer((previous) => ({ ...previous, image: imageUrl }));
      } else if (field === "promoCardImage" && section && index !== undefined) {
        const updatedCards = [
          ...(formData[section as keyof HomeSettings] as any).cards,
        ];
        updatedCards[index] = { ...updatedCards[index], image: imageUrl };
        setFormData((prev: HomeSettings) => ({
          ...prev,
          [section]: {
            ...(prev[section as keyof HomeSettings] as any),
            cards: updatedCards,
          },
        }));
        setHasChanges(true);
      } else if (field === "newPromoCardImage") {
        setNewPromoCard((previous) => ({ ...previous, image: imageUrl }));
      } else if (field === "newPromoCardTwoImage") {
        setNewPromoCardTwo((previous) => ({ ...previous, image: imageUrl }));
      } else if (field === "catalogueImage") {
        setFormData((prev: HomeSettings) => ({
          ...prev,
          catalogueSection: { ...prev.catalogueSection, image: imageUrl },
        }));
        setHasChanges(true);
      } else if (field === "backgroundImg") {
        setFormData((prev: HomeSettings) => ({
          ...prev,
          hero: { ...prev.hero, backgroundImg: imageUrl },
        }));
        setHasChanges(true);
      } else if (field === "characterImg") {
        setFormData((prev: HomeSettings) => ({
          ...prev,
          hero: { ...prev.hero, characterImg: imageUrl },
        }));
        setHasChanges(true);
      } else if (field === "partnerLogo") {
        setNewPartnerLogo(imageUrl);
      } else if (field === "gameCover") {
        setNewGameCover(imageUrl);
      }

      uploadSucceeded = true;
      setSuccess("Image uploaded and compressed successfully!");
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to upload image";
      setError(errorMessage);
    } finally {
      setUploadingImage(null);
      if (uploadSucceeded) {
        setImagePreview(null);
        setImagePreviewField(null);
      }
    }
  };

  // Clean data before sending to API
  const cleanDataForAPI = (data: HomeSettings): any => {
    return {
      hero: {
        slider: {
          enabled: data.hero.slider.enabled,
          settings: {
            autoplay: data.hero.slider.settings.autoplay,
            autoplaySpeed: data.hero.slider.settings.autoplaySpeed,
            showArrows: data.hero.slider.settings.showArrows,
            height: data.hero.slider.settings.height || "580px",
          },
          slides: data.hero.slider.slides.map((slide, idx) => ({
            id: slide.id || idx + 1,
            url: slide.url || "",
            alt: slide.alt || "",
            link: slide.link || "/shop",
            order: slide.order || idx,
          })),
        },
        offers: data.hero.offers.map((offer, idx) => ({
          id: offer.id || idx + 1,
          image: offer.image || "",
          imageBg: offer.imageBg || "bg-purple-100",
          title: offer.title || "",
          description: offer.description || "",
          linkText: offer.linkText || "Shop Now",
          linkUrl: offer.linkUrl || "/shop",
          order: offer.order || idx,
        })),
        backgroundImg: data.hero.backgroundImg || "",
        characterImg: data.hero.characterImg || "",
        partnerLogos: data.hero.partnerLogos || [],
        sidebarPromos: data.hero.sidebarPromos || [],
      },
      promotionalSection: {
        title: data.promotionalSection.title || "Featured Offers",
        enabled: data.promotionalSection.enabled !== false,
        cards: data.promotionalSection.cards.map((card, idx) => ({
          gameTitle: card.gameTitle || "",
          badge: card.badge || "",
          badgeColor: card.badgeColor || "purple",
          image: card.image || "",
          heading: card.heading || "",
          description: card.description || "",
          linkText: card.linkText || "Learn More",
          linkUrl: card.linkUrl || "/shop",
          order: card.order || idx,
        })),
      },
      promotionalSectionTwo: {
        title: data.promotionalSectionTwo.title || "More Offers",
        enabled: data.promotionalSectionTwo.enabled !== false,
        cards: data.promotionalSectionTwo.cards.map((card, idx) => ({
          gameTitle: card.gameTitle || "",
          badge: card.badge || "",
          badgeColor: card.badgeColor || "blue",
          image: card.image || "",
          heading: card.heading || "",
          description: card.description || "",
          linkText: card.linkText || "Learn More",
          linkUrl: card.linkUrl || "/shop",
          order: card.order || idx,
        })),
      },
      catalogueSection: {
        enabled: data.catalogueSection.enabled !== false,
        image: data.catalogueSection.image || "",
        badge: data.catalogueSection.badge || "New Arrivals",
        badgeIcon: data.catalogueSection.badgeIcon || "sparkles",
        title: data.catalogueSection.title || "Discover Your",
        coloredTitle: data.catalogueSection.coloredTitle || "Ultimate Gaming",
        description: data.catalogueSection.description || "",
        primaryBtn: {
          text: data.catalogueSection.primaryBtn?.text || "Go to Catalog",
          url: data.catalogueSection.primaryBtn?.url || "/categories",
        },
        secondaryBtn: {
          text: data.catalogueSection.secondaryBtn?.text || "Shop Now",
          url: data.catalogueSection.secondaryBtn?.url || "/shop",
        },
        stats: {
          customerCount: data.catalogueSection.stats?.customerCount || "2k+",
          rating: data.catalogueSection.stats?.rating || 4.8,
        },
      },
      offersSection: {
        title: data.offersSection?.title || "Latest Offers",
        cards: data.offersSection?.cards || [],
      },
      ctaBanner: {
        mainHeading: data.ctaBanner?.mainHeading || "",
        coloredHeading: data.ctaBanner?.coloredHeading || "",
        description: data.ctaBanner?.description || "",
        featuredGameCovers: data.ctaBanner?.featuredGameCovers || [],
        stats: {
          customerCount: data.ctaBanner?.stats?.customerCount || "2k+",
          rating: data.ctaBanner?.stats?.rating || 4.8,
        },
        primaryBtn: {
          text: data.ctaBanner?.primaryBtn?.text || "",
          url: data.ctaBanner?.primaryBtn?.url || "",
        },
        secondaryBtn: {
          text: data.ctaBanner?.secondaryBtn?.text || "",
          url: data.ctaBanner?.secondaryBtn?.url || "",
        },
      },
      freeResources: {
        enabled: data.freeResources.enabled,
        title: data.freeResources.title.trim(),
        description: data.freeResources.description.trim(),
        items: data.freeResources.items.map((item: FreeResourceItem, index: number) => ({
          kind: item.kind,
          title: item.title.trim(),
          description: item.description.trim(),
          imageUrl: item.imageUrl.trim(),
          linkUrl: item.linkUrl.trim(),
          linkText: item.linkText.trim() || (item.kind === "game" ? "Play now" : "Open"),
          order: index,
        })),
      },
    };
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    if (uploadingImage) {
      setError("Wait for the image upload to finish before saving");
      return;
    }

    if (!hasChanges) {
      setError("No changes to save");
      setTimeout(() => setError(null), 3000);
      return;
    }

    const invalidResource = formData.freeResources.items.find(
      (item) =>
        !item.title.trim() ||
        !isSafeResourceUrl(item.linkUrl.trim()) ||
        (item.imageUrl.trim() && !isSafeResourceUrl(item.imageUrl.trim())),
    );
    if (invalidResource) {
      setError(
        "Each free resource needs a title and an HTTPS or same-site destination URL. Image URLs must also be HTTPS or same-site paths.",
      );
      return;
    }

    setSaving(true);
    setSuccess(null);
    setError(null);

    try {
      const cleanedData = cleanDataForAPI(formData);
      await homeSettingsService.updateSettings(cleanedData);
      setInitialData(formData);
      setHasChanges(false);
      setSuccess("Home settings updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update settings";
      setError(errorMessage);
      console.error("Error updating settings:", err);
      if ((err as any).response) {
        console.error("Response data:", (err as any).response.data);
        const serverError = (err as any).response.data;
        if (serverError.message) {
          setError(`Server error: ${serverError.message}`);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  // Slider Management
  const addSliderSlide = async (): Promise<void> => {
    if (uploadingImage) {
      setError("Wait for the image upload to finish before adding the slide");
      return;
    }
    if (!newSliderSlide.url) {
      setError("Upload an image before adding the slide");
      return;
    }
    try {
      const updatedSlides = [...formData.hero.slider.slides, newSliderSlide];
      setFormData((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          slider: {
            ...prev.hero.slider,
            slides: updatedSlides,
          },
        },
      }));
      setNewSliderSlide({
        url: "",
        alt: "",
        link: "/shop",
        order: updatedSlides.length,
      });
      setHasChanges(true);
      setSuccess("Slider slide added! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to add slider slide";
      setError(errorMessage);
      console.error("Add slider slide error:", err);
    }
  };

  const updateSliderSlide = async (index: number): Promise<void> => {
    if (!editingSliderSlide) return;
    try {
      const updatedSlides = [...formData.hero.slider.slides];
      updatedSlides[index] = editingSliderSlide.data;
      setFormData((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          slider: {
            ...prev.hero.slider,
            slides: updatedSlides,
          },
        },
      }));
      setEditingSliderSlide(null);
      setImagePreview(null);
      setHasChanges(true);
      setSuccess("Slide updated! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update slider slide";
      setError(errorMessage);
      console.error("Update slider slide error:", err);
    }
  };

  const deleteSliderSlide = async (index: number): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this slide?")) {
      try {
        const updatedSlides = formData.hero.slider.slides.filter(
          (_, i) => i !== index,
        );
        setFormData((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            slider: {
              ...prev.hero.slider,
              slides: updatedSlides,
            },
          },
        }));
        setHasChanges(true);
        setSuccess("Slide deleted! Click Save to confirm.");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete slider slide";
        setError(errorMessage);
        console.error("Delete slider slide error:", err);
      }
    }
  };

  // Hero Offers Management
  const addHeroOffer = async (): Promise<void> => {
    if (!newHeroOffer.title.trim()) {
      setError("Enter a title before adding the offer");
      return;
    }
    if (!newHeroOffer.description.trim()) {
      setError("Enter a description before adding the offer");
      return;
    }
    if (!newHeroOffer.image) {
      setError("Upload an image before adding the offer");
      return;
    }
    try {
      const offerToAdd = {
        ...newHeroOffer,
        description: newHeroOffer.description || "",
        id: formData.hero.offers.length + 1,
        order: formData.hero.offers.length,
      };

      const updatedOffers = [...formData.hero.offers, offerToAdd];
      setFormData((prev) => ({
        ...prev,
        hero: { ...prev.hero, offers: updatedOffers },
      }));
      setNewHeroOffer({
        image: "",
        imageBg: "bg-purple-100",
        title: "",
        description: "",
        linkText: "Shop Now",
        linkUrl: "/shop",
        order: updatedOffers.length,
      });
      setHasChanges(true);
      setSuccess("Offer added! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to add hero offer";
      setError(errorMessage);
      console.error("Add hero offer error:", err);
    }
  };

  const updateHeroOffer = async (index: number): Promise<void> => {
    if (!editingHeroOffer) return;
    try {
      const cleanedOffer = {
        ...editingHeroOffer.data,
        description: editingHeroOffer.data.description || "",
        title: editingHeroOffer.data.title || "",
        image: editingHeroOffer.data.image || "",
        imageBg: editingHeroOffer.data.imageBg || "bg-purple-100",
        linkText: editingHeroOffer.data.linkText || "Shop Now",
        linkUrl: editingHeroOffer.data.linkUrl || "/shop",
        id: editingHeroOffer.data.id || index + 1,
        order: editingHeroOffer.data.order || index,
      };

      const updatedOffers = [...formData.hero.offers];
      updatedOffers[index] = cleanedOffer;

      setFormData((prev) => ({
        ...prev,
        hero: { ...prev.hero, offers: updatedOffers },
      }));
      setEditingHeroOffer(null);
      setImagePreview(null);
      setHasChanges(true);
      setSuccess("Offer updated! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update hero offer";
      setError(errorMessage);
      console.error("Update hero offer error:", err);
    }
  };

  const deleteHeroOffer = async (index: number): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      try {
        const updatedOffers = formData.hero.offers.filter(
          (_, i) => i !== index,
        );
        setFormData((prev) => ({
          ...prev,
          hero: { ...prev.hero, offers: updatedOffers },
        }));
        setHasChanges(true);
        setSuccess("Offer deleted! Click Save to confirm.");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete hero offer";
        setError(errorMessage);
        console.error("Delete hero offer error:", err);
      }
    }
  };

  // Add Promo Card
  const addPromoCard = async (
    section: "promotionalSection" | "promotionalSectionTwo",
  ): Promise<void> => {
    if (uploadingImage) {
      setError("Wait for the image upload to finish before adding the card");
      return;
    }
    const cardData =
      section === "promotionalSection" ? newPromoCard : newPromoCardTwo;
    if (
      !cardData.gameTitle.trim() ||
      !cardData.heading.trim() ||
      !cardData.description.trim()
    ) {
      setError("Enter the game title, heading, and description before adding the card");
      return;
    }
    if (!cardData.image) {
      setError("Upload an image before adding the card");
      return;
    }

    try {
      const updatedCards = [...(formData[section] as any).cards, cardData];
      setFormData((prev) => ({
        ...prev,
        [section]: {
          ...(prev[section] as any),
          cards: updatedCards,
        },
      }));

      if (section === "promotionalSection") {
        setNewPromoCard({
          gameTitle: "",
          badge: "",
          badgeColor: "purple",
          image: "",
          heading: "",
          description: "",
          linkText: "Learn More",
          linkUrl: "/shop",
          order: updatedCards.length,
        });
      } else {
        setNewPromoCardTwo({
          gameTitle: "",
          badge: "",
          badgeColor: "blue",
          image: "",
          heading: "",
          description: "",
          linkText: "Learn More",
          linkUrl: "/shop",
          order: updatedCards.length,
        });
      }

      setHasChanges(true);
      setSuccess("Promo card added! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to add promo card";
      setError(errorMessage);
      console.error("Add promo card error:", err);
    }
  };

  // Update Promo Card
  const updatePromoCard = async (
    section: "promotionalSection" | "promotionalSectionTwo",
    index: number,
  ): Promise<void> => {
    if (!editingPromoCard) return;
    try {
      const updatedCards = [...(formData[section] as any).cards];
      updatedCards[index] = editingPromoCard.data;
      setFormData((prev) => ({
        ...prev,
        [section]: {
          ...(prev[section] as any),
          cards: updatedCards,
        },
      }));
      setEditingPromoCard(null);
      setImagePreview(null);
      setHasChanges(true);
      setSuccess("Promo card updated! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update promo card";
      setError(errorMessage);
      console.error("Update promo card error:", err);
    }
  };

  // Delete Promo Card
  const deletePromoCard = async (
    section: "promotionalSection" | "promotionalSectionTwo",
    index: number,
  ): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this card?")) {
      try {
        const updatedCards = (formData[section] as any).cards.filter(
          (_: any, i: number) => i !== index,
        );
        setFormData((prev) => ({
          ...prev,
          [section]: {
            ...(prev[section] as any),
            cards: updatedCards,
          },
        }));
        setHasChanges(true);
        setSuccess("Promo card deleted! Click Save to confirm.");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete promo card";
        setError(errorMessage);
        console.error("Delete promo card error:", err);
      }
    }
  };

  // Partner Logos Management
  const addPartnerLogo = async (): Promise<void> => {
    if (uploadingImage) {
      setError("Wait for the logo upload to finish before adding it");
      return;
    }
    if (!newPartnerLogo) {
      setError("Upload a logo before adding it");
      return;
    }
    try {
      const updatedLogos = [...formData.hero.partnerLogos, newPartnerLogo];
      setFormData((prev) => ({
        ...prev,
        hero: { ...prev.hero, partnerLogos: updatedLogos },
      }));
      setNewPartnerLogo("");
      setHasChanges(true);
      setSuccess("Partner logo added! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to add partner logo";
      setError(errorMessage);
      console.error("Add partner logo error:", err);
    }
  };

  const removePartnerLogo = async (logoUrl: string): Promise<void> => {
    try {
      const updatedLogos = formData.hero.partnerLogos.filter(
        (logo) => logo !== logoUrl,
      );
      setFormData((prev) => ({
        ...prev,
        hero: { ...prev.hero, partnerLogos: updatedLogos },
      }));
      setHasChanges(true);
      setSuccess("Partner logo removed! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to remove partner logo";
      setError(errorMessage);
      console.error("Remove partner logo error:", err);
    }
  };

  // Game Cover Management
  const addGameCover = async (): Promise<void> => {
    if (!newGameCover) return;
    try {
      const updatedCovers = [
        ...formData.ctaBanner.featuredGameCovers,
        newGameCover,
      ];
      setFormData((prev) => ({
        ...prev,
        ctaBanner: { ...prev.ctaBanner, featuredGameCovers: updatedCovers },
      }));
      setNewGameCover("");
      setHasChanges(true);
      setSuccess("Game cover added! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to add game cover";
      setError(errorMessage);
      console.error("Add game cover error:", err);
    }
  };

  const removeGameCover = async (index: number): Promise<void> => {
    try {
      const updatedCovers = formData.ctaBanner.featuredGameCovers.filter(
        (_, i) => i !== index,
      );
      setFormData((prev) => ({
        ...prev,
        ctaBanner: { ...prev.ctaBanner, featuredGameCovers: updatedCovers },
      }));
      setHasChanges(true);
      setSuccess("Game cover removed! Click Save to confirm.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to remove game cover";
      setError(errorMessage);
      console.error("Remove game cover error:", err);
    }
  };

  // Theme classes
  const theme = {
    bg: isDarkMode ? "bg-admin-gray-900" : "bg-admin-gray-50",
    cardBg: isDarkMode ? "bg-admin-gray-800" : "bg-admin-white",
    text: isDarkMode ? "text-admin-white" : "text-admin-gray-900",
    textSecondary: isDarkMode ? "text-admin-gray-300" : "text-admin-gray-600",
    border: isDarkMode ? "border-admin-gray-700" : "border-admin-gray-200",
    input: isDarkMode
      ? "bg-admin-gray-700 border-admin-gray-600 text-admin-white"
      : "bg-admin-white border-admin-gray-300 text-admin-gray-900",
    sidebarBg: isDarkMode ? "bg-admin-gray-800" : "bg-admin-white",
    button: {
      primary: "bg-blue-500 hover:bg-blue-600 text-admin-white",
      success: "bg-green-500 hover:bg-green-600 text-admin-white",
      danger: "bg-red-500 hover:bg-red-600 text-admin-white",
      warning: "bg-yellow-500 hover:bg-yellow-600 text-admin-white",
      secondary: isDarkMode
        ? "bg-admin-gray-600 hover:bg-admin-gray-500 text-admin-white"
        : "bg-admin-gray-500 hover:bg-admin-gray-600 text-admin-white",
    },
  };

  // Sidebar menu items
  const sidebarItems = [
    {
      id: "slider",
      label: "Hero Slider",
      icon: "🎠",
      count: formData.hero.slider.slides.length,
    },
    {
      id: "offers",
      label: "Hero Offers",
      icon: "🎁",
      count: formData.hero.offers.length,
    },
    {
      id: "partners",
      label: "Partner Logos",
      icon: "🤝",
      count: formData.hero.partnerLogos.length,
    },
    {
      id: "promo1",
      label: "Promo Section 1",
      icon: "📢",
      count: formData.promotionalSection.cards.length,
    },
    {
      id: "promo2",
      label: "Promo Section 2",
      icon: "📢",
      count: formData.promotionalSectionTwo.cards.length,
    },
    { id: "catalogue", label: "Catalogue & CTA", icon: "📚", count: 0 },
    {
      id: "free-resources",
      label: "Free Resources",
      icon: "🎮",
      count: formData.freeResources.items.length,
    },
  ];

  return {
    isDarkMode, loading,     saving, error, setError, success, setSuccess,
    activeSidebarTab, setActiveSidebarTab, hasChanges, setHasChanges, formData, setFormData,
    newPartnerLogo, setNewPartnerLogo, newGameCover, setNewGameCover,
    newSliderSlide, setNewSliderSlide, editingSliderSlide, setEditingSliderSlide,
    newHeroOffer, setNewHeroOffer, editingHeroOffer, setEditingHeroOffer,
    newPromoCard, setNewPromoCard, editingPromoCard, setEditingPromoCard,
    newPromoCardTwo, setNewPromoCardTwo, uploadingImage, setUploadingImage,
    imagePreview, setImagePreview, imagePreviewField, theme, sidebarItems,
    toggleTheme, fetchHomeSettings, compressImage, handleImageUpload,
    cleanDataForAPI, handleSubmit, addSliderSlide, updateSliderSlide,
    deleteSliderSlide, addHeroOffer, updateHeroOffer, deleteHeroOffer,
    addPromoCard, updatePromoCard, deletePromoCard, addPartnerLogo,
    removePartnerLogo, addGameCover, removeGameCover,
  };
};

export type HomePageController = ReturnType<typeof useHomePageController>;

