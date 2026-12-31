import json
from pathlib import Path
import unittest
from turncheck import inspect_request


class Bridge(unittest.TestCase):
    def test_dictionary(self):
        self.assertEqual(inspect_request({"messages":[{"role":"user","content":"Hello"}]},
                                         request=True)["calls"], 0)

    def test_model(self):
        class Model:
            def model_dump(self, **kwargs):
                return json.loads((Path(__file__).parent.parent / "examples/mcp.json").read_text())[1]
        self.assertEqual(inspect_request([Model()]), {"calls":1,"issues":[]})
