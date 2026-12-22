# Run FreeCAD in Docker with Xvfb

Run the Linux GUI executable under `xvfb-run` inside Docker. This starts an independent FreeCAD session with working `ViewObject` properties and a virtual 3D view. Keep the display, FreeCAD settings, and installed add-ons inside the container. The command below uses a private display and a single staged job directory. See the [FreeCAD wiki's virtual display method](https://wiki.freecad.org/Headless_FreeCAD#Via_the_full_GUI_application_under_a_virtual_display).

## Build the image

Always use the latest available FreeCAD version for headless Docker jobs, and never a version below 26.3. Verify the installed version inside the container before each job. Reuse an image only while it meets this requirement; otherwise update or rebuild it.

Check the local Docker engine with `docker info`. From the `freecad-mcp` skill directory, build the bundled [Dockerfile](Dockerfile) as your regular host user. The build creates a named container user with your UID and GID so FreeCAD can initialize its own profile and write outputs to the staged directory. This recipe uses Debian trixie's FreeCAD package; if that package does not provide the latest version (>=26.3), update the image recipe to use a source that does before running a job. Install any workbenches required by a saved model in an image that meets the same version requirement.

```sh
docker build --build-arg "FREECAD_UID=$(id -u)" --build-arg "FREECAD_GID=$(id -g)" \
  -t freecad-skill-xvfb:trixie - < references/Dockerfile
```

## Stage and run a job

Create a fresh staging directory in a Docker-shareable location. For an existing project, copy in the saved `.FCStd` and any required linked files, preserving relative paths. Resolve external links to the staged copies and check the loaded object types before editing. Use `App.openDocument()` on the staged path, then `doc.saveAs()` to a distinct path under `/job/output`. Keep related files together when delivering projects that depend on relative links.

```sh
job_dir=$(mktemp -d)
mkdir "$job_dir/output"
```

Place the task macro at `$job_dir/job.FCMacro`. This example checks geometry and a GUI view provider, saves a model, and prints a completion message. For task macros, save requested outputs before closing the documents programmatically so unsaved changes cannot trigger a prompt in the virtual display.

```python
import FreeCAD as App
import FreeCADGui as Gui

try:
    doc = App.newDocument("BackgroundCheck")
    box = doc.addObject("Part::Box", "Box")
    box.Length = 40
    box.Width = 20
    box.Height = 6
    doc.recompute()

    if not box.Shape.isValid() or abs(box.Shape.Volume - 4800) > 1e-6:
        raise RuntimeError("Unexpected box geometry")
    box.ViewObject.ShapeColor = (0.2, 0.5, 0.8)
    Gui.activeDocument().activeView().viewAxonometric()
    doc.saveAs("/job/output/BackgroundCheck.FCStd")
    print("Saved and verified BackgroundCheck.FCStd", flush=True)
finally:
    for name in App.listDocuments():
        App.closeDocument(name)
    Gui.getMainWindow().close()
```

Run the macro from the shell. FreeCAD uses the container's Xvfb display throughout the job. Only the staged directory is mounted from the host. Adjust the timeout for larger models.

```sh
docker run --rm --init --network none \
  --mount "type=bind,source=$job_dir,target=/job" \
  --workdir /job \
  freecad-skill-xvfb:trixie \
  timeout --kill-after=10s 5m \
  xvfb-run -a -e /dev/stderr -s '-screen 0 1280x1024x24' \
  freecad /job/job.FCMacro > "$job_dir/run.log" 2>&1
```

Check the exit status, macro log, and requested output files. FreeCAD can report a macro exception in the log while the GUI process exits normally. Verify the final feature or export before returning it. For every modeling job, save a PNG with `Gui.activeDocument().activeView().saveImage(...)` before closing the document. Inspect it from the host and repeat after corrections. If the job times out, inspect the log for startup or modal dialog errors and resolve them in the container. Keep the user's desktop session out of retries.
