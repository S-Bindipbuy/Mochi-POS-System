const ABSOLUTE_URL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function storageImage(image, folder) {
    if (!image) {
        return "";
    }

    const value = String(image).trim();

    if (!value) {
        return "";
    }

    if (ABSOLUTE_URL.test(value) || value.startsWith("/")) {
        return value;
    }

    const clean = value
        .replace(/^\/+/, "")
        .replace(new RegExp(`^${folder}/`), "");

    return `/storage/${folder}/${clean}`;
}

export function productImageUrl(image) {
    return storageImage(image, "images");
}

export function userImageUrl(image) {
    return storageImage(image, "users");
}

export function initialOf(name) {
    return name?.trim()?.charAt(0)?.toUpperCase() || "?";
}
