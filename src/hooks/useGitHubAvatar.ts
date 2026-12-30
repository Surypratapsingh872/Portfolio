import { useEffect, useState } from 'react';
import { getGitHubSnapshot } from '../services/githubClient';

const FALLBACK_AVATAR = '/images/sury-portrait.svg';

interface UseGitHubAvatarResult {
  avatarUrl: string;
  loading: boolean;
  error: string | null;
  isFallback: boolean;
  githubLogin: string;
  profileName: string | null;
  markImageFailed: () => void;
}

/**
 * Dynamically fetches the user's GitHub public profile via GitHub REST API
 * (using the existing cached backend proxy / direct API client) and extracts
 * `avatar_url`. Never hardcodes a GitHub image URL.
 */
export function useGitHubAvatar(
  username = import.meta.env.VITE_GITHUB_USERNAME || 'Surypratapsingh872',
  fallbackUrl = FALLBACK_AVATAR
): UseGitHubAvatarResult {
  const [avatarUrl, setAvatarUrl] = useState<string>(fallbackUrl);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(true);
  const [profileName, setProfileName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getGitHubSnapshot(username, false)
      .then((snapshot) => {
        if (cancelled) return;
        const fetchedAvatar = snapshot?.profile?.avatar_url;
        if (typeof fetchedAvatar === 'string' && fetchedAvatar.startsWith('http')) {
          setAvatarUrl(fetchedAvatar);
          setIsFallback(false);
          setProfileName(snapshot.profile.name || snapshot.profile.login);
        } else {
          setAvatarUrl(fallbackUrl);
          setIsFallback(true);
          setError('GitHub profile did not return a valid avatar_url.');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setAvatarUrl(fallbackUrl);
        setIsFallback(true);
        setError(err instanceof Error ? err.message : 'Failed to load GitHub avatar.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username, fallbackUrl]);

  const markImageFailed = () => {
    setAvatarUrl(fallbackUrl);
    setIsFallback(true);
    setError('Unable to render remote GitHub avatar; showing local fallback.');
  };

  return {
    avatarUrl,
    loading,
    error,
    isFallback,
    githubLogin: username,
    profileName,
    markImageFailed,
  };
}
