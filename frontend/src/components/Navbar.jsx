export default function Navbar() {

  return (

    <header className="navbar">

      <a className="brand" href="#home">

        <span className="brand-mark">A</span>

        <span>
          Ahgzly
          <span className="brand-dot">.</span>
        </span>

      </a>

      <nav aria-label="التنقل الرئيسي">

        <a href="#home">الرئيسية</a>

        <a href="#booking">احجز موعدك</a>

      </nav>

      <a className="nav-cta" href="#booking">

        احجز الآن

        <span>↗</span>

      </a>

    </header>

  );

}