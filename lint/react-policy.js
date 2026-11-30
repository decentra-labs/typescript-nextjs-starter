// @ts-nocheck -- Oxlint supplies the ESLint-compatible AST and scope objects at runtime.
function isUseEffectKey(key, computed) {
  return computed || key.type === 'Literal'
    ? key.type === 'Literal' && key.value === 'useEffect'
    : key.type === 'Identifier' && key.name === 'useEffect';
}

export default {
  meta: { name: 'starter' },
  rules: {
    'no-react-use-effect': {
      meta: {
        messages: { banned: 'React useEffect is disallowed in this starter.' },
      },
      create(context) {
        const { sourceCode } = context;

        function isReactImport(node) {
          if (node.type !== 'Identifier') return false;

          for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
            const binding = scope.set.get(node.name);
            if (!binding) continue;

            return binding.defs.some(
              ({ node: specifier, parent, type }) =>
                type === 'ImportBinding' &&
                parent.source.value === 'react' &&
                (specifier.type === 'ImportDefaultSpecifier' ||
                  specifier.type === 'ImportNamespaceSpecifier' ||
                  specifier.imported?.name === 'default'),
            );
          }

          return false;
        }

        function report(node) {
          context.report({ node, messageId: 'banned' });
        }

        return {
          ImportSpecifier(node) {
            if (node.parent.source.value === 'react' && isUseEffectKey(node.imported, false)) {
              report(node);
            }
          },
          MemberExpression(node) {
            if (isUseEffectKey(node.property, node.computed) && isReactImport(node.object)) {
              report(node.property);
            }
          },
          'ObjectPattern > Property'(node) {
            if (!isUseEffectKey(node.key, node.computed)) return;

            const assignment = node.parent.parent;
            const source = assignment.type === 'VariableDeclarator' ? assignment.init : assignment.right;
            if (source && isReactImport(source)) report(node.key);
          },
        };
      },
    },
  },
};
