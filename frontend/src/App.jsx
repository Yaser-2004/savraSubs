import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function App() {

  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("");
  const [slides, setSlides] = useState("");

  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);

  const [downloadUrl, setDownloadUrl] = useState("");

  const handleGenerate = async () => {

    try {

      setLoading(true);

      setStatus("Creating Job...");

      setDownloadUrl("");

      const response = await axios.post(
        "https://savra-backend-otf1.onrender.com/api/ppt/generate",
        {
          topic,
          grade: Number(grade),
          slides: Number(slides)
        }
      );

      const jobId = response.data.jobId;

      setStatus("Queued");

      const interval = setInterval(async () => {

        const statusRes = await axios.get(
          `https://savra-backend-otf1.onrender.com/api/ppt/status/${jobId}`
        );

        const jobStatus = statusRes.data.status;

        setStatus(jobStatus);
        setProgress(statusRes.data.progress || 0);

        if (jobStatus === "completed") {

          clearInterval(interval);

          const result = statusRes.data.result;
          console.log("Result:", result);

          setDownloadUrl(
            `https://savra-backend-otf1.onrender.com${result.downloadUrl}`
          );

          toast.success("PPT Generated Successfully!");
          setLoading(false);
        }

        if (jobStatus === "failed") {

          clearInterval(interval);
          toast.error("PPT Generation Failed");
          setLoading(false);

          setStatus("Failed");
        }

      }, 2000);

    } catch (error) {

      console.log(error);

      setLoading(false);

      setStatus("Something went wrong");
    }
  };

  return (

    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Savra PPT Generator
        </h1>

        <div className="space-y-4">

          <input
            type="text"
            placeholder="Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="number"
            placeholder="Grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="number"
            placeholder="Number of Slides"
            value={slides}
            onChange={(e) => setSlides(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 transition text-white font-semibold py-3 rounded-xl"
          >
            {
              loading
                ? "Generating..."
                : "Generate PPT"
            }
          </button>

        </div>

        {
          status && (
            <div className="mt-6 bg-slate-100 rounded-xl p-4">

              <p className="text-slate-700">
                Status:
                <span className="font-semibold ml-2 capitalize">
                  {status}
                </span>
              </p>

            </div>
          )
        }

        {
          loading && (
            <div className="mt-4">

              <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">

                <div
                  className="bg-blue-600 h-4 transition-all duration-500"
                  style={{
                    width: `${progress}%`
                  }}
                />

              </div>

              <p className="text-sm text-slate-600 mt-2">
                {progress}% completed
              </p>

            </div>
          )
        }

        {
          downloadUrl && (
            <a
              href={downloadUrl}
              target="_blank"
              className="block mt-6 text-center bg-green-600 hover:bg-green-700 transition text-white font-semibold py-3 rounded-xl"
            >
              Download PPT
            </a>
          )
        }

      </div>

    </div>
  );
}

export default App;