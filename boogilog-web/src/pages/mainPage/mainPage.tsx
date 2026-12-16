import { Link } from 'react-router-dom';

function MainPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-lg">
        <h1 className="text-4xl font-bold text-blue-600">
          BOOGILOG
        </h1>

        <p className="mt-3 text-gray-500">
          부기로그에 오신 것을 환영합니다.
        </p>

        <div className="mt-8 flex justify-center gap-3">
          <Link
            to="/mini-home"
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            미니홈피
          </Link>

          <button
            className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            퀘스트북
          </button>
        </div>
      </div>
    </main>
  );
}

export default MainPage;
