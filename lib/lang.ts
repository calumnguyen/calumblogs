/** Letters only Vietnamese uses: enough to tell screen readers which voice to use. */
const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

/** "vi" for Vietnamese text, otherwise undefined (inherits the page's English). */
export function langOf(text: string): 'vi' | undefined {
  return VIETNAMESE.test(text) ? 'vi' : undefined;
}
