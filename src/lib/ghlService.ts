export interface GhlPublishPayload {
  email: string;
  userName: string;
  businnessName: string;
  customFields: {
    smartcard_bio: string;
    smartcard_photo_url: string;
    smartcard_total_links: number;
    smartcard_active_contacts: string;
    smartcard_last_published_at: string;
  };
  links_detail: Record<string, string>;
}

export const buildGhlPublishPayload = ({
  email,
  username,
  businessName,
  bio,
  photoUrl,
  links,
  contacts,
}: {
  email: string;
  username: string;
  businessName: string;
  bio: string;
  photoUrl: string;
  links: Array<{ title: string; url: string; platform: string; isActive?: boolean }>;
  contacts: Array<{ type: string; number: string; label?: string; isActive?: boolean }>;
}): GhlPublishPayload => {
  const activeLinks = (links || []).filter((l) => l.isActive !== false);
  const activeContacts = (contacts || []).filter((c) => c.isActive !== false && Boolean(c.number));

  const activeContactsStr = activeContacts
    .map((c) => {
      const typeName =
        c.type?.toLowerCase() === "whatsapp"
          ? "WhatsApp"
          : c.type?.toLowerCase() === "phone"
          ? "Phone"
          : "Email";
      return `${typeName} (${c.number})`;
    })
    .join(", ");

  const linksDetail: Record<string, string> = {};
  const platformCounts: Record<string, number> = {};

  activeLinks.forEach((l) => {
    let platform = (l.platform || "url").toLowerCase();
    if (platform === "web") platform = "url";
    
    platformCounts[platform] = (platformCounts[platform] || 0) + 1;
    const key = `${platform}_${platformCounts[platform]}`;
    linksDetail[key] = l.url || "";
  });

  activeContacts.forEach((c) => {
    const type = (c.type || "phone").toLowerCase();
    
    platformCounts[type] = (platformCounts[type] || 0) + 1;
    const key = `${type}_${platformCounts[type]}`;
    linksDetail[key] = c.number || "";
  });

  return {
    email: email || "",
    userName: username || "",
    businnessName: businessName || "",
    customFields: {
      smartcard_bio: bio || "",
      smartcard_photo_url: photoUrl || "",
      smartcard_total_links: activeLinks.length + activeContacts.length,
      smartcard_active_contacts: activeContactsStr,
      smartcard_last_published_at: new Date().toISOString(),
    },
    links_detail: linksDetail,
  };
};

export const sendPublishDataToGHL = async (payload: GhlPublishPayload) => {
  const webhookUrl = import.meta.env.VITE_GHL_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "no-cors",
      });
      console.log("[GHL Sync] Data sent to GHL Webhook:", payload);
    } catch (err) {
      console.warn("[GHL Sync] Failed to send to GHL Webhook:", err);
    }
  }
};
