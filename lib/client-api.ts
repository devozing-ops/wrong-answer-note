'use client';

import { useCallback, useEffect, useState } from 'react';

// 화면에서 서버 데이터에 접근하는 유일한 통로. Supabase 를 직접 부르지 않고 /api 만 호출한다.
export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      cache: 'no-store',
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.');
  }

  let body: unknown = null;
  let isJson = true;
  try {
    body = await res.json();
  } catch {
    isJson = false; // 본문이 비어 있거나 JSON 이 아님
  }

  if (!res.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    throw new Error(message);
  }
  if (!isJson) {
    throw new Error('서버 응답을 해석하지 못했습니다. 잠시 후 다시 시도해 주세요.');
  }
  return body as T;
}

type Result<T> = { key: string; data?: T; error?: string };

// GET 데이터를 불러온다. url 이 바뀌면 다시 불러오고, 도착 전에는 loading 이 true 이다.
export function useFetch<T>(url: string | null) {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = url === null ? null : `${url}#${nonce}`;

  useEffect(() => {
    if (url === null || key === null) return;
    let cancelled = false;
    apiFetch<T>(url).then(
      (data) => {
        if (!cancelled) setResult({ key, data });
      },
      (e: unknown) => {
        if (!cancelled) setResult({ key, error: e instanceof Error ? e.message : '알 수 없는 오류' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [url, key]);

  const current = result && result.key === key ? result : null;
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback(
    (data: T) => {
      if (key !== null) setResult({ key, data });
    },
    [key],
  );

  return {
    data: current?.data,
    error: current?.error,
    loading: key !== null && current === null,
    reload,
    setData,
  };
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date(iso))
    .replace(/\.\s*/g, '.')
    .replace(/\.$/, '');
}
