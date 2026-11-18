from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Movie, StreamingChannel

User = get_user_model()


class AuthEndpointsTests(APITestCase):
    def test_unauthenticated_requests_are_rejected(self):
        movies_res = self.client.get('/api/v1/movies/')
        channels_res = self.client.get('/api/v1/streaming-channels/')
        self.assertEqual(movies_res.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(channels_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_registration_login_and_logout_flow(self):
        register_res = self.client.post(
            '/api/v1/dj-rest-auth/registration/',
            {
                'username': 'marco_rossi',
                'email': 'marco@esempio.it',
                'password1': 'SicuraPass2026!',
                'password2': 'SicuraPass2026!',
            },
            format='json',
        )
        self.assertEqual(register_res.status_code, status.HTTP_201_CREATED)
        self.assertIn('key', register_res.data)

        login_res = self.client.post(
            '/api/v1/dj-rest-auth/login/',
            {
                'username': 'marco_rossi',
                'password': 'SicuraPass2026!',
            },
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.data['key']

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        logout_res = self.client.post('/api/v1/dj-rest-auth/logout/')
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        after_logout = self.client.get('/api/v1/movies/')
        self.assertEqual(after_logout.status_code, status.HTTP_401_UNAUTHORIZED)


class MovieApiTests(APITestCase):
    def setUp(self):
        self.owner_user = User.objects.create_user(
            username='giulia',
            email='giulia@esempio.it',
            password='Password123!',
        )
        self.other_user = User.objects.create_user(
            username='luca',
            email='luca@esempio.it',
            password='Password123!',
        )
        self.staff_user = User.objects.create_user(
            username='admin_staff',
            email='admin@esempio.it',
            password='Password123!',
            is_staff=True,
        )
        self.channel_rai = StreamingChannel.objects.create(name='RaiPlay')
        self.channel_mubi = StreamingChannel.objects.create(name='MUBI')
        self.movie = Movie.objects.create(
            owner=self.owner_user,
            streaming_channel=self.channel_rai,
            title='Nuovo Cinema Paradiso',
            subtitle='Versione restaurata',
            director='Giuseppe Tornatore',
            description='Un regista ricorda la sua infanzia nel cinema di paese.',
        )

    def test_owner_crud_movies_and_channel_persistence(self):
        self.client.force_authenticate(user=self.owner_user)

        list_res = self.client.get('/api/v1/movies/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)

        create_res = self.client.post(
            '/api/v1/movies/',
            {
                'title': 'La grande bellezza',
                'subtitle': 'Edizione speciale',
                'director': 'Paolo Sorrentino',
                'description': 'Un ritratto di Roma tra feste e malinconia.',
                'streaming_channel': self.channel_mubi.id,
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        created_id = create_res.data['id']
        self.assertEqual(create_res.data['streaming_channel'], self.channel_mubi.id)
        self.assertEqual(Movie.objects.get(id=created_id).owner, self.owner_user)

        detail_res = self.client.get(f'/api/v1/movies/{created_id}/')
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data['title'], 'La grande bellezza')

        patch_res = self.client.patch(
            f'/api/v1/movies/{created_id}/',
            {'subtitle': 'Edizione integrale'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['subtitle'], 'Edizione integrale')

        delete_res = self.client.delete(f'/api/v1/movies/{created_id}/')
        self.assertEqual(delete_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Movie.objects.filter(id=created_id).exists())

    def test_is_owner_or_read_only_permission(self):
        self.client.force_authenticate(user=self.other_user)

        get_res = self.client.get(f'/api/v1/movies/{self.movie.id}/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)

        put_res = self.client.put(
            f'/api/v1/movies/{self.movie.id}/',
            {
                'title': 'Titolo modificato',
                'subtitle': '',
                'director': 'Regista Prova',
                'description': 'Descrizione di prova.',
                'streaming_channel': self.channel_rai.id,
            },
            format='json',
        )
        self.assertEqual(put_res.status_code, status.HTTP_403_FORBIDDEN)

        patch_res = self.client.patch(
            f'/api/v1/movies/{self.movie.id}/',
            {'title': 'Modifica non autorizzata'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_403_FORBIDDEN)

        delete_res = self.client.delete(f'/api/v1/movies/{self.movie.id}/')
        self.assertEqual(delete_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_streaming_channel_is_admin_or_read_only(self):
        self.client.force_authenticate(user=self.other_user)
        list_res = self.client.get('/api/v1/streaming-channels/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)

        create_forbidden = self.client.post(
            '/api/v1/streaming-channels/',
            {'name': 'Canale Test'},
            format='json',
        )
        self.assertEqual(create_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        delete_forbidden = self.client.delete(
            f'/api/v1/streaming-channels/{self.channel_rai.id}/'
        )
        self.assertEqual(delete_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.staff_user)
        create_ok = self.client.post(
            '/api/v1/streaming-channels/',
            {'name': 'Prime Video'},
            format='json',
        )
        self.assertEqual(create_ok.status_code, status.HTTP_201_CREATED)

        delete_ok = self.client.delete(
            f'/api/v1/streaming-channels/{create_ok.data["id"]}/'
        )
        self.assertEqual(delete_ok.status_code, status.HTTP_204_NO_CONTENT)

    def test_openapi_schema_endpoint(self):
        self.client.force_authenticate(user=self.owner_user)
        schema_res = self.client.get('/api/v1/schema/')
        self.assertEqual(schema_res.status_code, status.HTTP_200_OK)
