"""Packs the extension into a .vsix without needing vsce."""

import json
import zipfile
from xml.sax.saxutils import escape, quoteattr

meta = json.load(open("package.json", encoding="utf-8"))
manifest = f"""<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id={quoteattr(meta['name'])} Version={quoteattr(meta['version'])} Publisher={quoteattr(meta['publisher'])} />
    <DisplayName>{escape(meta['displayName'])}</DisplayName>
    <Description xml:space="preserve">{escape(meta['description'])}</Description>
    <Categories>Other</Categories>
    <Properties><Property Id="Microsoft.VisualStudio.Code.Engine" Value={quoteattr(meta['engines']['vscode'])} /></Properties>
  </Metadata>
  <Installation><InstallationTarget Id="Microsoft.VisualStudio.Code" /></Installation>
  <Dependencies />
  <Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" /></Assets>
</PackageManifest>
"""
types = """<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="json" ContentType="application/json" /><Default Extension="vsixmanifest" ContentType="text/xml" /><Default Extension="js" ContentType="application/javascript" /><Default Extension="css" ContentType="text/css" /><Default Extension="md" ContentType="text/markdown" /></Types>
"""
name = f"{meta['name']}-{meta['version']}.vsix"
with zipfile.ZipFile(name, "w", zipfile.ZIP_DEFLATED) as out:
    out.writestr("extension.vsixmanifest", manifest)
    out.writestr("[Content_Types].xml", types)
    for file in ("package.json", "preview.css", "preview.js", "README.md"):
        out.write(file, f"extension/{file}")
print(name)
