import tempfile,unittest,zipfile
from pathlib import Path
from tools.mcmap_import import export_mcmap,validate,make_png,MapImportError

class ImporterPackageTests(unittest.TestCase):
    def test_png_header(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td)/"map.png"; make_png(p,2,2,bytes([10,20,30])*4)
            self.assertEqual(p.read_bytes()[:8],b"\x89PNG\r\n\x1a\n")
    def test_mcmap_export_and_validate(self):
        world={"bounds":{"min_x":0,"max_x":15,"min_z":0,"max_z":15},"chunks":[{"x":0,"z":0,"surface":[(64,"minecraft:grass_block")]*256,"sections":[{"y":4,"palette":["minecraft:grass_block","minecraft:oak_planks"],"blocks":[0]*4096}]}]}
        with tempfile.TemporaryDirectory() as td:
            out=Path(td)/"test.mcmap"; result=export_mcmap(world,out,"Test World")
            self.assertEqual(result["chunks"],1); self.assertEqual(validate(out)["name"],"Test World")
            with zipfile.ZipFile(out) as z: self.assertIn("chunks/0_0.json",z.namelist())
    def test_rejects_missing_files(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td)/"bad.mcmap"
            with zipfile.ZipFile(p,"w") as z: z.writestr("empty.txt","x")
            with self.assertRaises(MapImportError): validate(p)

if __name__=="__main__": unittest.main()
