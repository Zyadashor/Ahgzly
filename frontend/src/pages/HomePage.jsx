import Navbar from "../components/Navbar";

import BookingForm from "../components/BookingForm";

export default function HomePage() {

  return (

    <main id="home">

      <Navbar />


      <section className="hero">

        <div className="hero-content">

          <div className="availability">

            <span></span>

            احجز وقتك بسهولة

          </div>


          <h1>

            إطلالتك تبدأ

            <br />

            من <span>حجزك.</span>

          </h1>


          <p className="hero-description">

            وقتك مهم، ومظهرك يستاهل الأفضل.

            احجز مع حلاقك المفضل في خطوات بسيطة

            ومن غير انتظار.

          </p>


          <a
            className="hero-button"
            href="#booking"
          >

            احجز موعدك الآن

            <span>←</span>

          </a>


          <div className="hero-footnote">

            <span className="sparkle">✳</span>

            حجز سريع • تجربة أسهل • وقتك محفوظ

          </div>

        </div>


        <div
          className="hero-art"
          aria-label="رسم توضيحي لأدوات الحلاقة"
        >

          <div className="art-circle circle-one"></div>

          <div className="art-circle circle-two"></div>


          <div className="art-card">

            <div className="art-top">

              <span>AHGZLY</span>

              <span>EST. 2026</span>

            </div>


            <div className="razor-icon">
              ✂
            </div>


            <div className="art-caption">

              YOUR STYLE.

              <br />

              <strong>YOUR TIME.</strong>

            </div>


            <div className="art-bottom">

              <span>BARBER BOOKING</span>

              <span>01 — 04</span>

            </div>

          </div>


          <span className="floating-star">✳</span>

          <span className="floating-label">
            LOOK SHARP.
          </span>

        </div>

      </section>



      <section
        className="booking-section"
        id="booking"
      >

        <div className="booking-intro">

          <span className="section-number">
            01 / BOOKING
          </span>


          <h2>

            موعدك الجاي

            <br />

            على <span>مزاجك.</span>

          </h2>


          <p>
            اختار الحلاق اللي تفضله، وسيب الباقي علينا.
          </p>


          <div className="booking-decoration">

            A<span>.</span>

          </div>

        </div>


        <BookingForm />

      </section>



      <footer className="footer">

        <a className="brand" href="#home">

          <span className="brand-mark">A</span>

          <span>
            Ahgzly<span className="brand-dot">.</span>
          </span>

        </a>


        <span>
          © {new Date().getFullYear()} Ahgzly. كل الحقوق محفوظة.
        </span>


        <a href="#home">
          العودة للأعلى ↑
        </a>

      </footer>

    </main>

  );

}