var pyodidePromise = null;
var OUTPUT_LIMIT = 10000;

function loadPyodideOnce() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async function () {
    importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
    var py = await loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
    });
    py.runPython("import sys\nsys.modules['js'] = None\nsys.modules['pyodide_js'] = None\n");
    return py;
  })();
  pyodidePromise.catch(function () { pyodidePromise = null; });
  return pyodidePromise;
}

self.onmessage = async function (e) {
  var data = e.data || {};
  var id = data.id;
  var code = String(data.code || "");
  var output = "";
  var truncated = false;
  function append(text) {
    if (output.length >= OUTPUT_LIMIT) { truncated = true; return; }
    var room = OUTPUT_LIMIT - output.length;
    if (text.length > room) { output += text.slice(0, room); truncated = true; }
    else output += text;
  }
  try {
    var py = await loadPyodideOnce();
    py.setStdout({ batched: function (t) { append(t + "\n"); } });
    py.setStderr({ batched: function (t) { append(t + "\n"); } });
    if (data.mode === "compile") {
      py.globals.set("__gakucode_src__", code);
      try {
        py.runPython("compile(__gakucode_src__, '<main.py>', 'exec')");
      } finally {
        py.globals.delete("__gakucode_src__");
      }
      self.postMessage({ id: id, ok: true, output: "", truncated: false });
      return;
    }
    var globals = py.toPy({ __name__: "__main__" });
    try {
      await py.runPythonAsync(code, { globals: globals });
    } finally {
      if (globals && globals.destroy) globals.destroy();
    }
    self.postMessage({ id: id, ok: true, output: output, truncated: truncated });
  } catch (err) {
    self.postMessage({
      id: id, ok: false, output: output, truncated: truncated,
      error: String(err && err.message ? err.message : err)
    });
  }
};
