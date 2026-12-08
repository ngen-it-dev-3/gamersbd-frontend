import React from "react";
import { uploadImage } from "@/services/imageUpload.service";
import { useHomePageContext } from "./HomePageContext";

const HomePageModals: React.FC = () => {
  const {
    compressImage,
    editingSliderSlide,
    editingHeroOffer,
    editingPromoCard,
    imagePreview,
    setEditingSliderSlide,
    setEditingHeroOffer,
    setEditingPromoCard,
    setError,
    setImagePreview,
    setSuccess,
    setUploadingImage,
    theme,
    updateSliderSlide,
    updateHeroOffer,
    updatePromoCard,
    uploadingImage,
  } = useHomePageContext();

  return (
    <>
      {/* Edit Slider Slide Modal */}
      {editingSliderSlide && (
        <div
          className="fixed inset-0 bg-admin-black/50 flex items-center justify-center z-50"
          onClick={(e) =>
            e.target === e.currentTarget && setEditingSliderSlide(null)
          }
        >
          <div
            className={`${theme.cardBg} rounded-xl shadow-xl p-6 w-full max-w-md mx-4`}
          >
            <h3 className={`text-xl font-bold mb-4 ${theme.text}`}>
              Edit Slide
            </h3>
            <div className="space-y-4">
              {(editingSliderSlide.data.url || imagePreview) && (
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${theme.text}`}
                  >
                    Current Image
                  </label>
                  <img
                    src={imagePreview || editingSliderSlide.data.url}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                </div>
              )}

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Upload New Image
                </label>
                <input
                  key={`upload-slide-${editingSliderSlide.index}`}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        setError("Please upload an image file");
                        return;
                      }
                      if (file.size > 10 * 1024 * 1024) {
                        setError("Image size should be less than 10MB");
                        return;
                      }
                      setUploadingImage({ field: "editSliderImage" });
                      try {
                        const imageUrl = await uploadImage(
                          await compressImage(file, 1200, 0.8),
                        );
                        setEditingSliderSlide((previous) =>
                          previous
                            ? {
                              ...previous,
                              data: { ...previous.data, url: imageUrl },
                            }
                            : previous,
                        );
                        setImagePreview(imageUrl);
                        setSuccess("Image uploaded successfully!");
                        setTimeout(() => setSuccess(null), 2000);
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : "Failed to upload image",
                        );
                      } finally {
                        setUploadingImage(null);
                        e.target.value = "";
                      }
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                  disabled={!!uploadingImage}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Alt Text
                </label>
                <input
                  type="text"
                  placeholder="Alt Text"
                  value={editingSliderSlide.data.alt}
                  onChange={(e) =>
                    setEditingSliderSlide({
                      ...editingSliderSlide,
                      data: { ...editingSliderSlide.data, alt: e.target.value },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Link URL
                </label>
                <input
                  type="text"
                  placeholder="Link URL"
                  value={editingSliderSlide.data.link}
                  onChange={(e) =>
                    setEditingSliderSlide({
                      ...editingSliderSlide,
                      data: {
                        ...editingSliderSlide.data,
                        link: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setEditingSliderSlide(null);
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.secondary}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateSliderSlide(editingSliderSlide.index);
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.primary}`}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Hero Offer Modal */}
      {editingHeroOffer && (
        <div
          className="fixed inset-0 bg-admin-black/50 flex items-center justify-center z-50"
          onClick={(e) =>
            e.target === e.currentTarget && setEditingHeroOffer(null)
          }
        >
          <div
            className={`${theme.cardBg} rounded-xl shadow-xl p-6 w-full max-w-md mx-4`}
          >
            <h3 className={`text-xl font-bold mb-4 ${theme.text}`}>
              Edit Offer
            </h3>
            <div className="space-y-4">
              {(editingHeroOffer.data.image || imagePreview) && (
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${theme.text}`}
                  >
                    Current Image
                  </label>
                  <img
                    src={imagePreview || editingHeroOffer.data.image}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                </div>
              )}

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Upload New Image
                </label>
                <input
                  key={`upload-offer-${editingHeroOffer.index}`}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        setError("Please upload an image file");
                        return;
                      }
                      if (file.size > 10 * 1024 * 1024) {
                        setError("Image size should be less than 10MB");
                        return;
                      }
                      setUploadingImage({ field: "editHeroOfferImage" });
                      try {
                        const imageUrl = await uploadImage(
                          await compressImage(file, 1200, 0.8),
                        );
                        setEditingHeroOffer((previous) =>
                          previous
                            ? {
                              ...previous,
                              data: { ...previous.data, image: imageUrl },
                            }
                            : previous,
                        );
                        setImagePreview(imageUrl);
                        setSuccess("Image uploaded successfully!");
                        setTimeout(() => setSuccess(null), 2000);
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : "Failed to upload image",
                        );
                      } finally {
                        setUploadingImage(null);
                        e.target.value = "";
                      }
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                  disabled={!!uploadingImage}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Title
                </label>
                <input
                  type="text"
                  value={editingHeroOffer.data.title}
                  onChange={(e) =>
                    setEditingHeroOffer({
                      ...editingHeroOffer,
                      data: { ...editingHeroOffer.data, title: e.target.value },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Description
                </label>
                <input
                  type="text"
                  value={editingHeroOffer.data.description || ""}
                  onChange={(e) =>
                    setEditingHeroOffer({
                      ...editingHeroOffer,
                      data: {
                        ...editingHeroOffer.data,
                        description: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Link URL
                </label>
                <input
                  type="text"
                  value={editingHeroOffer.data.linkUrl}
                  onChange={(e) =>
                    setEditingHeroOffer({
                      ...editingHeroOffer,
                      data: {
                        ...editingHeroOffer.data,
                        linkUrl: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Background Color
                </label>
                <select
                  value={editingHeroOffer.data.imageBg}
                  onChange={(e) =>
                    setEditingHeroOffer({
                      ...editingHeroOffer,
                      data: {
                        ...editingHeroOffer.data,
                        imageBg: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                >
                  <option value="bg-purple-100">Purple</option>
                  <option value="bg-blue-100">Blue</option>
                  <option value="bg-green-100">Green</option>
                  <option value="bg-orange-100">Orange</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setEditingHeroOffer(null);
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.secondary}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateHeroOffer(editingHeroOffer.index);
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.primary}`}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Promo Card Modal */}
      {editingPromoCard && (
        <div
          className="fixed inset-0 bg-admin-black/50 flex items-center justify-center z-50"
          onClick={(e) =>
            e.target === e.currentTarget && setEditingPromoCard(null)
          }
        >
          <div
            className={`${theme.cardBg} rounded-xl shadow-xl p-6 w-full max-w-md mx-4`}
          >
            <h3 className={`text-xl font-bold mb-4 ${theme.text}`}>
              Edit Promo Card
            </h3>
            <div className="space-y-4">
              {(editingPromoCard.data.image || imagePreview) && (
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${theme.text}`}
                  >
                    Current Image
                  </label>
                  <img
                    src={imagePreview || editingPromoCard.data.image}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                </div>
              )}

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Upload New Image
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        setError("Please upload an image file");
                        return;
                      }
                      if (file.size > 10 * 1024 * 1024) {
                        setError("Image size should be less than 10MB");
                        return;
                      }
                      setUploadingImage({ field: "editPromoCardImage" });
                      try {
                        const imageUrl = await uploadImage(
                          await compressImage(file, 1200, 0.8),
                        );
                        setEditingPromoCard((previous) =>
                          previous
                            ? {
                              ...previous,
                              data: {
                                ...previous.data,
                                image: imageUrl,
                              },
                            }
                            : previous,
                        );
                        setImagePreview(imageUrl);
                        setSuccess("Image uploaded successfully!");
                        setTimeout(() => setSuccess(null), 2000);
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : "Failed to upload image",
                        );
                      } finally {
                        setUploadingImage(null);
                      }
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                  disabled={!!uploadingImage}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Game Title
                </label>
                <input
                  type="text"
                  value={editingPromoCard.data.gameTitle}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: {
                        ...editingPromoCard.data,
                        gameTitle: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Badge
                </label>
                <input
                  type="text"
                  value={editingPromoCard.data.badge}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: { ...editingPromoCard.data, badge: e.target.value },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Heading
                </label>
                <input
                  type="text"
                  value={editingPromoCard.data.heading}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: {
                        ...editingPromoCard.data,
                        heading: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Description
                </label>
                <textarea
                  value={editingPromoCard.data.description}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: {
                        ...editingPromoCard.data,
                        description: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                  rows={3}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Link URL
                </label>
                <input
                  type="text"
                  value={editingPromoCard.data.linkUrl}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: {
                        ...editingPromoCard.data,
                        linkUrl: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${theme.text}`}
                >
                  Badge Color
                </label>
                <select
                  value={editingPromoCard.data.badgeColor}
                  onChange={(e) =>
                    setEditingPromoCard({
                      ...editingPromoCard,
                      data: {
                        ...editingPromoCard.data,
                        badgeColor: e.target.value,
                      },
                    })
                  }
                  className={`w-full px-3 py-2 border rounded-lg ${theme.input}`}
                >
                  <option value="purple">Purple</option>
                  <option value="blue">Blue</option>
                  <option value="green">Green</option>
                  <option value="orange">Orange</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setEditingPromoCard(null);
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.secondary}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updatePromoCard(
                    editingPromoCard.section,
                    editingPromoCard.index,
                  );
                  setImagePreview(null);
                }}
                className={`px-4 py-2 rounded-lg ${theme.button.primary}`}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HomePageModals;
