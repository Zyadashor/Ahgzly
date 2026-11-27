
import { useState } from "react";
import { createBooking } from "../services/api";

const BARBERS = [
  "Ashor",
  "Elsawy",
  "Momen",
  "Fastest Available"
];

function isEgyptianPhone(phone) {
  const normalized = phone.replace(/[\s-]/g, "");
  return /^(?:\+20|0020)?1[0125][0-9]{8}$/.test(normalized);
}

export default function BookingForm() {
  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    barberName: ""
  });

  const [status, setStatus] = useState({
    type: "",
    message: ""
  });

  const [bookingResult, setBookingResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });

    setStatus({
      type: "",
      message: ""
    });

    setBookingResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const phoneNumber = form.phoneNumber.trim();

    if (!name || !phoneNumber || !form.barberName) {
      setStatus({
        type: "error",
        message: "من فضلك أكمل جميع البيانات."
      });
      return;
    }

    if (!isEgyptianPhone(phoneNumber)) {
      setStatus({
        type: "error",
        message: "من فضلك أدخل رقم هاتف مصري صحيح."
      });
      return;
    }

    setLoading(true);
    setBookingResult(null);

    setStatus({
      type: "",
      message: ""
    });

    try {
      const response = await createBooking({
        name,
        phoneNumber,
        barberName: form.barberName
      });

      // createBooking returns response.data directly
      const booking = response?.data;

      const assignedBarber = booking?.barberName;
      const telegramLink = booking?.telegramLink;

      setBookingResult({
        barberName: assignedBarber,
        telegramLink
      });

      setStatus({
        type: "success",
        message: assignedBarber
          ? `تم حجز موعدك بنجاح عند ${assignedBarber}!`
          : "تم حجز موعدك بنجاح!"
      });

      setForm({
        name: "",
        phoneNumber: "",
        barberName: ""
      });

    } catch (error) {
      const message =
        error.response?.data?.message ||
        "حدث خطأ أثناء الحجز. حاول مرة أخرى.";

      setStatus({
        type: "error",
        message
      });

    } finally {
      setLoading(false);
    }
  }

  function openTelegram() {
    if (!bookingResult?.telegramLink) return;

    window.open(
      bookingResult.telegramLink,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <form
      className="booking-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="form-heading">
        <span className="eyebrow">
          خطوتك الأولى لإطلالة جديدة
        </span>

        <h2>
          احجز <span>موعدك</span>
        </h2>

        <p>
          املأ بياناتك وسنتولى تأكيد حجزك.
        </p>
      </div>

      <label htmlFor="name">الاسم</label>

      <input
        id="name"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="اكتب اسمك بالكامل"
        value={form.name}
        onChange={updateField}
        maxLength={100}
        required
      />

      <label htmlFor="phoneNumber">رقم الهاتف</label>

      <input
        id="phoneNumber"
        name="phoneNumber"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="01XXXXXXXXX"
        value={form.phoneNumber}
        onChange={updateField}
        maxLength={20}
        required
      />

      <label htmlFor="barberName">اختر الحلاق</label>

      <select
        id="barberName"
        name="barberName"
        value={form.barberName}
        onChange={updateField}
        required
      >
        <option value="" disabled>
          اختر الحلاق
        </option>

        {BARBERS.map((barber) => (
          <option key={barber} value={barber}>
            {barber === "Fastest Available"
              ? "Fastest Available (أقل حلاق انتظارًا)"
              : barber}
          </option>
        ))}
      </select>

      <button
        className="submit-button"
        type="submit"
        disabled={loading}
      >
        {loading ? "جارٍ تأكيد الحجز..." : "تأكيد الحجز"}

        {!loading && <span>←</span>}
      </button>

      {status.message && (
        <div
          className={`form-message ${status.type}`}
          role="status"
          aria-live="polite"
        >
          {status.message}
        </div>
      )}

      {bookingResult?.telegramLink && (
        <div className="telegram-link-box">
          <h3>🎉 حجزك اتأكد بنجاح!</h3>

          <p>
            اربط حساب Telegram علشان يوصلك إشعار لما دورك يقرب.
          </p>

          <button
            type="button"
            className="telegram-button"
            onClick={openTelegram}
          >
            ✈️ اربط Telegram واستقبل إشعارات دورك
          </button>

          <small>
            اضغط الزر وافتح البوت ثم اضغط Start لإتمام الربط.
          </small>
        </div>
      )}

      {status.type === "success" && !bookingResult?.telegramLink && (
        <p>
          رابط ربط Telegram غير متاح حاليًا. احتفظ بتأكيد حجزك.
        </p>
      )}

      <p className="form-note">
        بياناتك تُستخدم لإتمام الحجز والتواصل معك بشأنه فقط.
      </p>
    </form>
  );
}
