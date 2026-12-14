const API_URL = "https://nasvyazi-backend.onrender.com/api/register";

const contactPresets = {
  vk: {
    label: "Ссылка или ID ВКонтакте *",
    type: "text",
    placeholder: "https://vk.com/id123456 или vk.com/nickname",
    inputMode: "url",
  },
  telegram: {
    label: "Ник в Telegram *",
    type: "text",
    placeholder: "@username",
    inputMode: "text",
  },
  phone: {
    label: "Номер телефона *",
    type: "tel",
    placeholder: "+7 (900) 123-45-67",
    inputMode: "tel",
  },
  email: {
    label: "Электронная почта *",
    type: "email",
    placeholder: "name@example.com",
    inputMode: "email",
  },
};

function validateFormData({ fullname, age, city, contactMethodValue, contactValue }) {
  const nameParts = fullname.split(/\s+/).filter(Boolean);
  if (nameParts.length < 2 || !/^[А-ЯЁA-Zа-яёa-z\s-]+$/u.test(fullname)) {
    return "Укажите корректные имя и фамилию (например, Иван Иванов).";
  }

  const ageNum = Number(age);
  if (!Number.isInteger(ageNum) || ageNum < 14 || ageNum > 99) {
    return "Возраст должен быть числом от 14 до 99.";
  }

  if (city.length < 2 || !/^[А-ЯЁA-Zа-яёa-z\s-]+$/u.test(city)) {
    return "Укажите корректное название города.";
  }

  if (!contactValue) {
    return "Укажите выбранный контакт для связи.";
  }

  if (contactMethodValue === "vk") {
    const vkOk =
      /^(https?:\/\/)?(www\.)?(vk\.com|vk\.ru)\/[A-Za-z0-9._-]{2,}\/?$/i.test(contactValue) ||
      /^(id\d+|[A-Za-z0-9._-]{3,})$/i.test(contactValue);
    if (!vkOk) {
      return "Введите корректную ссылку на ВК, id или ник (например, vk.com/username или @username).";
    }
  }

  if (contactMethodValue === "telegram") {
    const tgClean = contactValue.startsWith("@") ? contactValue.slice(1) : contactValue;
    if (!/^[A-Za-z0-9_]{5,32}$/.test(tgClean)) {
      return "Введите корректный ник в Telegram (например, @username, от 5 символов).";
    }
  }

  if (contactMethodValue === "phone") {
    const digitsOnly = contactValue.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return "Введите корректный номер телефона (например, +7 900 123-45-67).";
    }
  }

  if (contactMethodValue === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactValue)) {
      return "Введите корректный адрес электронной почты (например, name@example.com).";
    }
  }

  return "";
}

document.addEventListener("DOMContentLoaded", () => {
  const contactMethod = document.getElementById("contact-method");
  const contactLabel = document.getElementById("contact-label");
  const contactInput = document.getElementById("contact-input");
  const form = document.getElementById("registrationForm");

  function syncContactField() {
    if (!contactMethod || !contactLabel || !contactInput) return;
    const preset = contactPresets[contactMethod.value];
    if (!preset) return;
    contactLabel.textContent = preset.label;
    contactInput.type = preset.type;
    contactInput.placeholder = preset.placeholder;
    contactInput.inputMode = preset.inputMode;
  }

  if (contactMethod) {
    contactMethod.addEventListener("change", syncContactField);
    syncContactField();
  }

  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = document.getElementById("form-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const fullname = (formData.get("fullname") || "").toString().trim();
    const age = (formData.get("age") || "").toString().trim();
    const city = (formData.get("city") || "").toString().trim();
    const contactMethodValue = (formData.get("contact_method") || "").toString().trim();
    const contactValue = (formData.get("contact") || "").toString().trim();

    const validationError = validateFormData({
      fullname,
      age,
      city,
      contactMethodValue,
      contactValue,
    });

    if (validationError) {
      if (statusEl) statusEl.textContent = validationError;
      return;
    }

    const payload = {
      fullname,
      name: fullname,
      age,
      city,
      contact_method: contactMethodValue,
      contact: contactValue,
      vk: contactMethodValue === "vk" ? contactValue : "",
      telegram: contactMethodValue === "telegram" ? contactValue : "",
      phone: contactMethodValue === "phone" ? contactValue : "",
      email: contactMethodValue === "email" ? contactValue : "",
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Отправка...";
    }
    if (statusEl) {
      statusEl.textContent = "Отправляем заявку (первый запрос может занять до 30–50 секунд, если сервер просыпается)...";
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Ошибка при отправке заявки.");
      }

      if (statusEl) {
        statusEl.textContent = "Заявка успешно отправлена! Мы скоро свяжемся с вами.";
      }
      form.reset();
      syncContactField();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message || "Не удалось отправить заявку. Попробуйте ещё раз.";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить заявку";
      }
    }
  });
});
