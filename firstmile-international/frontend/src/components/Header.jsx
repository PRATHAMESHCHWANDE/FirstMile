import Brand from './Brand';

export default function Header() {
  return (
    <header>
      <Brand />
      <nav>
        <a href="#about">About</a>
        <a href="#products">Products</a>
        <a href="#markets">Markets</a>
        <a href="#contact">Contact</a>
        <a className="navbtn" href="#contact">
          Request a quote →
        </a>
      </nav>
    </header>
  );
}
