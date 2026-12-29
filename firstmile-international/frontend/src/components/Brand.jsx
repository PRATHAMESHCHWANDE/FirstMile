import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="mark">F↗</span>
      <span>
        FIRSTMILE<small>INTERNATIONAL</small>
      </span>
    </Link>
  );
}
