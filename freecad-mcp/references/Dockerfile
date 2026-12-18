FROM debian:trixie-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        fonts-dejavu-core freecad libgl1-mesa-dri xauth xvfb \
    && rm -rf /var/lib/apt/lists/*

ARG FREECAD_UID=1000
ARG FREECAD_GID=1000
RUN (getent group "$FREECAD_GID" >/dev/null || groupadd --gid "$FREECAD_GID" cadjob) \
    && useradd --uid "$FREECAD_UID" --gid "$FREECAD_GID" --create-home cadjob \
    && install -d -m 1777 /tmp/.X11-unix

ENV HOME=/home/cadjob \
    LIBGL_ALWAYS_SOFTWARE=1
USER cadjob
