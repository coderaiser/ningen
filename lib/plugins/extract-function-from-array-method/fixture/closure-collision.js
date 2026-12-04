function render(children, createSubElement) {
    return children.map((child) => createSubElement(child));
}
