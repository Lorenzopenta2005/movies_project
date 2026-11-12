from rest_framework import serializers
from .models import Movie, StreamingChannel

__all__ = ['StreamingChannelSerializer', 'MovieSerializer']


class StreamingChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = StreamingChannel
        fields = ['id', 'name']


class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = [
            'id',
            'title',
            'subtitle',
            'director',
            'description',
            'streaming_channel',
        ]
