import { Link } from 'react-router-dom';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer>
      <Brand />
      <span>Quality textiles. Global connections.</span>
      <small>© {new Date().getFullYear()} Firstmile International. All rights reserved.</small>
      <Link to="/admin">Admin</Link>
    </footer>
  );
}
