#!/usr/bin/env python3
"""Start Nengo GUI on 127.0.0.1:8080 and print the login URL before serving."""

import sys

from nengo_gui.guibackend import GuiServerSettings, ModelContext
from nengo_gui.gui import BaseGUI

filename = sys.argv[1]
prefix = (sys.argv[2] if len(sys.argv) > 2 else "/nengo-v2").rstrip("/")
settings = GuiServerSettings(("127.0.0.1", 8080), auto_shutdown=0, prefix=prefix)
gui = BaseGUI(ModelContext(filename=filename), settings)
print(f"NENGO {gui.server.get_url()}", flush=True)
gui.start()
