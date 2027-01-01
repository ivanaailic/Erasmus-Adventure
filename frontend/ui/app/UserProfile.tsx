'use client';

import { useEffect, useRef, useState } from 'react';
import type { AuthUser } from '@/api/types';
import {
  getProfile,
  getProfileStats,
  getProfileGameModes,
  getProfileGames,
} from '@/api/apiProfileService';

import type {
  ProfileStats,
  ProfileGameMode,
  ProfileHistory,
} from '@/api/apiProfileService';

import styles from './UserProfile.module.css';

type Props = {
  onClose: () => void;
};

const number = (value: number | null) =>
  value === null ? '—' : value.toLocaleString('en-GB');

const date = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB') : '—';

const duration = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours > 0
    ? `${hours} h ${minutes} min`
    : `${minutes} min ${seconds % 60} s`;
};

const difficulties = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export default function UserProfile({ onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [modes, setModes] = useState<ProfileGameMode[]>([]);
  const [history, setHistory] = useState<ProfileHistory | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      getProfile(),
      getProfileStats(),
      getProfileGameModes(),
    ])
      .then(([profile, statistics, gameModes]) => {
        if (!active) return;

        setUser(profile.user);
        setStats(statistics);
        setModes(gameModes.gameModes);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load the profile.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    setHistoryLoading(true);
    setHistoryError('');

    getProfileGames(page)
      .then((data) => {
        if (active) setHistory(data);
      })
      .catch(() => {
        if (active) {
          setHistoryError('Could not load game history.');
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.profile}
      aria-labelledby="profile-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.top}>
        <span className={styles.eyebrow}>MY ACCOUNT</span>

        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close profile"
        >
          ×
        </button>
      </div>

      <h1 id="profile-title" className={styles.title}>
        My profile
      </h1>

      {loading && <p>Loading profile…</p>}
      {error && <p className={styles.error}>{error}</p>}

      {user && stats && (
        <>
          <div className={styles.userCard}>
            <div className={styles.avatar}>
              {user.username.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{user.username}</h2>
              <p>{user.email}</p>
              <small>
                Member since {date(user.createdAt)}
              </small>
            </div>
          </div>

          <h2 className={styles.sectionTitle}>
            My statistics
          </h2>

          <div className={styles.stats}>
            {[
              ['Games played', number(stats.gamesPlayed)],
              ['Total points', number(stats.totalScore)],
              ['Correct answers', number(stats.totalCorrectAnswers)],
              ['Best score', number(stats.bestScore)],
              ['Average points', number(stats.averageScore)],
              ['Play time', duration(stats.totalDurationMs)],
            ].map(([label, value]) => (
              <div className={styles.stat} key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <p className={styles.lastPlayed}>
            Last played game: {date(stats.lastPlayedAt)}
          </p>

          <h2 className={styles.sectionTitle}>
            Performance by game mode
          </h2>

          <div className={styles.modes}>
            {modes.map((mode) => (
              <article
                className={styles.mode}
                key={mode.gameModeId}
              >
                <h3>{mode.name}</h3>

                <span>
                  Odigrane igre: {mode.gamesPlayed}
                </span>

                <span>
                  Average score: {number(mode.averageScore)}
                </span>

                <span>
                  Najboljši rezultat: {number(mode.bestScore)}
                </span>

                <span>
                  Pravilni odgovori: {mode.totalCorrectAnswers}
                </span>

                {mode.gamesPlayed === 0 && (
                  <small>This game mode has not been played yet.</small>
                )}
              </article>
            ))}
          </div>

          <h2 className={styles.sectionTitle}>
            Game history
          </h2>

          {historyLoading ? (
            <p>Loading game history…</p>
          ) : historyError ? (
            <p className={styles.error}>{historyError}</p>
          ) : history?.games.length === 0 ? (
            <p className={styles.empty}>
              You have not played any games yet. Start your first quiz!
            </p>
          ) : (
            history && (
              <>
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Game mode</th>
                        <th>Difficulty</th>
                        <th>Points</th>
                        <th>Correct answers</th>
                        <th>Time</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.games.map((game) => (
                        <tr key={game.id}>
                          <td>{game.name}</td>
                          <td>
                            {game.gameMode === 'timed_challenge'
                              ? '—'
                              : difficulties[game.difficulty]}
                          </td>
                          <td>{number(game.score)}</td>
                          <td>{game.correctAnswers}</td>
                          <td>{duration(game.durationMs)}</td>
                          <td>{date(game.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className={styles.pagination}>
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>

                  <span>
                    {page} / {history.pagination.totalPages}
                  </span>

                  <button
                    disabled={!history.pagination.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </>
            )
          )}
        </>
      )}
    </dialog>
  );
}