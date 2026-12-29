import os
import tempfile
import unittest

from werkzeug.security import generate_password_hash

from app import TOKENS, create_app


class FirstmileApiTestCase(unittest.TestCase):
    def setUp(self):
        self.db_fd, self.db_path = tempfile.mkstemp(suffix='.db')
        os.environ['ADMIN_USERNAME'] = 'admin'
        os.environ['ADMIN_PASSWORD_HASH'] = generate_password_hash('test-password-123')
        TOKENS.clear()
        self.app = create_app({'TESTING': True, 'DATABASE_PATH': self.db_path, 'SECRET_KEY': 'test-secret'})
        self.client = self.app.test_client()

    def tearDown(self):
        os.close(self.db_fd)
        if os.path.exists(self.db_path):
            os.remove(self.db_path)

    def _login(self):
        res = self.client.post(
            '/api/admin/login',
            json={'username': 'admin', 'password': 'test-password-123'},
        )
        self.assertEqual(res.status_code, 200)
        return res.get_json()['token']

    def test_health_check(self):
        res = self.client.get('/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()['status'], 'ok')

    def test_create_inquiry_validation_and_honeypot(self):
        # Missing required fields
        res = self.client.post('/api/inquiries', json={'name': 'Alice'})
        self.assertEqual(res.status_code, 400)

        # Invalid email
        res = self.client.post(
            '/api/inquiries',
            json={
                'name': 'Alice',
                'email': 'not-an-email',
                'country': 'Netherlands',
                'product': 'Cotton T-Shirts',
                'message': 'Need 500 units',
            },
        )
        self.assertEqual(res.status_code, 400)

        # Invalid product
        res = self.client.post(
            '/api/inquiries',
            json={
                'name': 'Alice',
                'email': 'alice@example.com',
                'country': 'Netherlands',
                'product': 'Silk Scarves',
                'message': 'Need 500 units',
            },
        )
        self.assertEqual(res.status_code, 400)

        # Honeypot silently succeeds without inserting
        res = self.client.post(
            '/api/inquiries',
            json={'website': 'http://spam.example.com'},
        )
        self.assertEqual(res.status_code, 201)

        token = self._login()
        listed = self.client.get('/api/admin/inquiries', headers={'Authorization': f'Bearer {token}'})
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.get_json()['inquiries']), 0)

    def test_inquiry_lifecycle_and_admin_auth(self):
        # Unauthenticated admin request rejected
        res = self.client.get('/api/admin/inquiries')
        self.assertEqual(res.status_code, 401)

        # Create valid inquiry
        res = self.client.post(
            '/api/inquiries',
            json={
                'name': 'Bob Buyer',
                'company': 'NorthSea Retail',
                'email': 'bob@northsea.example',
                'country': 'Netherlands',
                'product': 'Cotton Terry Towels',
                'quantity': '1000 pcs',
                'message': 'Please share GSM options and FOB pricing.',
            },
        )
        self.assertEqual(res.status_code, 201)

        token = self._login()
        headers = {'Authorization': f'Bearer {token}'}

        # List inquiries
        res = self.client.get('/api/admin/inquiries?status=new', headers=headers)
        self.assertEqual(res.status_code, 200)
        inquiries = res.get_json()['inquiries']
        self.assertEqual(len(inquiries), 1)
        inquiry_id = inquiries[0]['id']

        # Update status
        res = self.client.patch(
            f'/api/admin/inquiries/{inquiry_id}',
            headers=headers,
            json={'status': 'contacted'},
        )
        self.assertEqual(res.status_code, 200)

        # Filter by updated status
        res = self.client.get('/api/admin/inquiries?status=contacted', headers=headers)
        self.assertEqual(len(res.get_json()['inquiries']), 1)

        # Delete inquiry
        res = self.client.delete(f'/api/admin/inquiries/{inquiry_id}', headers=headers)
        self.assertEqual(res.status_code, 200)

        # Deleting again returns 404
        res = self.client.delete(f'/api/admin/inquiries/{inquiry_id}', headers=headers)
        self.assertEqual(res.status_code, 404)


if __name__ == '__main__':
    unittest.main()
