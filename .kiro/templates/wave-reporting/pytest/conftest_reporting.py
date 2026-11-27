"""pytest helpers for wave-gate reports.

Copy into your tests folder as ``conftest.py`` (or merge into an existing one).
Run pytest with ``-o junit_family=xunit1 --junitxml=<file>`` so the recorded
properties appear in the JUnit XML that wave-gate reads.

Usage in tests::

    @pytest.mark.req("FR-6.9")
    @pytest.mark.persona("P4 External Reviewer")
    @pytest.mark.category("Role/Security")
    def test_reviewer_cannot_generate():
        \"\"\"Reviewer must never invoke generation (FR-6.9).\"\"\"

Requirement IDs written in a test's docstring are also picked up automatically.
"""
import pytest

_MARKERS = {
    "req": "req(*ids): requirement or story IDs this test verifies",
    "persona": "persona(name): user type exercised by this test",
    "category": "category(name): UI | UX | Functionality | Role/Security | Safety",
    "stub": "stub: this test exercises a stub or mock (must be user-approved)",
}


def pytest_configure(config):
    for name, desc in _MARKERS.items():
        config.addinivalue_line("markers", f"{name}: {desc}")


@pytest.fixture(autouse=True)
def _wave_gate_properties(request, record_property):
    node = request.node
    req = node.get_closest_marker("req")
    if req and req.args:
        record_property("requirements", ",".join(str(a) for a in req.args))
    for key in ("persona", "category"):
        mark = node.get_closest_marker(key)
        if mark and mark.args:
            record_property(key, str(mark.args[0]))
    if node.get_closest_marker("stub"):
        record_property("stub", "true")
    func = getattr(node, "function", None)
    doc = (getattr(func, "__doc__", None) or "").strip()
    if doc:
        record_property("description", doc.splitlines()[0])
