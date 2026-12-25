/* Native search process for book.py: reads "player opponent ms" lines (hex hex dec), answers "move score depth selectivity". */
#include "engine.c"
int main(void){uint64_t p,o;int ms;engine_init("eval.dat",22,1);
 while(scanf("%" SCNx64 " %" SCNx64 " %d",&p,&o,&ms)==3){engine_clear();int x=engine_search(p,o,ms,0);
  printf("%d %d %d %d\n",x,engine_score(),engine_depth(),engine_selectivity());fflush(stdout);}
 return 0;}
